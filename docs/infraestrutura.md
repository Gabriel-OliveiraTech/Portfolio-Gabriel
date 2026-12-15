# Infraestrutura do portfólio

Como o site é hospedado na AWS, o que cada parte do Terraform faz e como funciona o deploy automático.

**Divisão de responsabilidades:**

| Quem | Cuida de | Quando roda |
|---|---|---|
| **Terraform** ([`infra/`](../infra)) | Infraestrutura: bucket, CloudFront, WAF, DNS, plano e o papel do deploy | Manualmente, com `terraform apply`, quando um `.tf` muda |
| **GitHub Actions** ([`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)) | Conteúdo: os arquivos de `site/` e a limpeza do cache | Sozinho, a cada push na `main` que mude algo em `site/` |

## Visão geral

```
Visitante ──HTTPS──► Route 53 ──► CloudFront (plano Free) ──OAC──► S3 privado (us-east-1)
                                     ▲            ▲                      ▲
                                  AWS WAF     Certificado ACM            │ envia os arquivos
                                                                         │
git push ──► GitHub Actions ──OIDC──► papel IAM (só S3 + invalidação) ───┘
```

| Arquivo | Conteúdo |
|---|---|
| [`main.tf`](../infra/main.tf) | Providers, locals, bucket S3, CloudFront, WAF e plano Free |
| [`github-actions.tf`](../infra/github-actions.tf) | Provedor OIDC do GitHub e o papel IAM do deploy (seção 7) |
| [`domain.tf`](../infra/domain.tf) | Domínio: zona do Route 53, certificado do ACM e registros DNS |
| [`variables.tf`](../infra/variables.tf) | Valores informados por quem usa o código |
| [`outputs.tf`](../infra/outputs.tf) | Valores exibidos ao final do `apply` |
| [`bootstrap/`](../infra/bootstrap) | Terraform separado que cria o bucket do state (seção 11) |
| [`terraform.tfvars.example`](../infra/terraform.tfvars.example) | Modelo do `terraform.tfvars` (o arquivo real fica fora do Git) |

---

## 1. Configuração geral

| Bloco | O que faz |
|---|---|
| `terraform` | Exige Terraform 1.10+ (trava nativa do S3 e blocos `removed`) e fixa os providers: `aws ~> 6.69` (necessário para o plano Free) e `random` |
| `backend "s3"` | Estado remoto no bucket `gabrieloliveira-cloud-tfstate`, criado pelo bootstrap (seção 11), com trava nativa do S3 |
| `provider "aws"` | Provider principal: região de `var.region`, perfil de `var.aws_profile` e as tags `Project` e `ManagedBy` em todos os recursos |
| `provider "aws"` (`us_east_1`) | Provider fixo em us-east-1, usado pelo WAF, pelo certificado e pelo plano, que só existem nessa região |

**Por que dois providers:** o CloudFront é global, mas é administrado a partir de us-east-1, então o certificado, o WAF e o plano precisam nascer lá. O bucket pode ficar em qualquer região. Com o provider fixo, trocar a região do bucket não quebra o resto.

| Recurso | Precisa estar em us-east-1? | Por quê |
|---|---|---|
| Certificado ACM | Sim | O CloudFront só aceita certificados de us-east-1 |
| WAF | Sim | O escopo `CLOUDFRONT` só existe em us-east-1 |
| Plano Free | Sim | A API dos planos só existe em us-east-1 |
| Bucket S3 | Não | É só a origem. O CloudFront busca onde ele estiver |
| Zona do Route 53 | Não tem região | O Route 53 é global |

---

## 2. Locals

Valores que pertencem ao código: regras técnicas, cálculos e expressões reaproveitadas.

| Local | Valor | O que faz |
|---|---|---|
| `use_domain` | `var.domain_name != ""` | `true` se um domínio foi informado. Liga ou desliga tudo o que é de domínio |

As regras de Content-Type e Cache-Control dos arquivos ficavam aqui. Com o deploy automático, elas passaram para o script de deploy (seção 7).

---

## 3. Bucket S3 privado

| Recurso | O que faz |
|---|---|
| `random_id.suffix` | Gera 8 caracteres aleatórios para o nome do bucket, que precisa ser único no mundo |
| `aws_s3_bucket` | Cria o bucket `portfolio-gabriel-<sufixo>` na região de `var.region` |
| `aws_s3_bucket_public_access_block` | Bloqueia todo acesso público (as 4 opções). É isso que torna o bucket privado |
| `aws_s3_bucket_ownership_controls` | Desliga as ACLs. O acesso fica só por política |
| `aws_s3_bucket_server_side_encryption_configuration` | Criptografia AES256 |
| `aws_s3_bucket_versioning` | Guarda as versões anteriores dos arquivos |
| `aws_s3_bucket_lifecycle_configuration` | Apaga as versões antigas depois de 30 dias, mantendo as 5 mais recentes |
| `aws_iam_policy_document` + `aws_s3_bucket_policy` | Única porta de entrada: só o CloudFront desta distribuição lê (`s3:GetObject` com `AWS:SourceArn`) |
| `removed { from = aws_s3_object.site }` | Os arquivos do site saíram do Terraform. O bloco `removed` com `destroy = false` tirou os objetos do state **sem apagá-los** do bucket. Agora quem envia é o deploy (seção 7) |

**Por que us-east-1:** quem atende os visitantes é o CloudFront, a partir do ponto de presença mais próximo (inclusive São Paulo). O bucket só é lido quando o cache expira, então a região dele quase não afeta a velocidade. Além disso, us-east-1 costuma ser a região mais barata.

---

## 4. CloudFront

| Recurso | O que faz |
|---|---|
| `aws_cloudfront_origin_access_control` | Identidade (OAC) que o CloudFront usa para ler o bucket. Assina toda requisição com SigV4 |
| `data.aws_cloudfront_cache_policy` | Política gerenciada `CachingOptimized`: respeita o Cache-Control de cada arquivo e comprime com gzip e brotli |
| `data.aws_cloudfront_response_headers_policy` | Política gerenciada `SecurityHeadersPolicy`: HSTS, `nosniff`, bloqueio de iframe de outro site e `Referrer-Policy` |
| `aws_cloudfront_distribution` | A distribuição (detalhes abaixo) |

| Configuração | O que faz |
|---|---|
| `default_root_object` | Quem acessa `/` recebe o `index.html` |
| `price_class` | Pontos de presença usados. `PriceClass_All` inclui o Brasil |
| `web_acl_id` | Liga o WAF. Obrigatório no plano Free |
| `aliases` | O domínio próprio. Sem domínio, fica só o `*.cloudfront.net` |
| `tags` | `Name` exibido no console da AWS, somado às tags padrão (`Project`, `ManagedBy`) |
| `origin` | Aponta para o bucket, usando o OAC |
| `viewer_protocol_policy` | Redireciona HTTP para HTTPS |
| `allowed_methods` | Só `GET` e `HEAD`: é impossível enviar dados ou apagar algo pelo site |
| `compress` | Comprime HTML, CSS e JS |
| `custom_error_response` | Página inexistente: o 403 do S3 privado vira um 404 mostrando a home |
| `restrictions` | Nenhum país bloqueado |
| `viewer_certificate` | Com domínio, usa o certificado do ACM com SNI e TLS 1.2 no mínimo |

**Política CachingOptimized:**

| Configuração | Valor | Significado |
|---|---|---|
| TTL mínimo | 1 segundo | Nunca guarda por menos que isso |
| TTL padrão | 1 dia | Usado quando o arquivo não tem Cache-Control |
| TTL máximo | 1 ano | Nunca guarda por mais que isso |

**Segurança:** bucket privado + OAC + política com `AWS:SourceArn` garantem que ninguém acessa o S3 direto. Todo acesso passa pelo CloudFront e pelo WAF.

---

## 5. WAF

| Configuração | O que faz |
|---|---|
| `aws_wafv2_web_acl` | Firewall de aplicação com escopo `CLOUDFRONT`, em us-east-1 |
| `default_action { allow }` | Libera tudo o que nenhuma regra bloquear |
| `dynamic "rule"` | Cria as 3 regras a partir de uma lista, sem repetir código |
| `AWSManagedRulesCommonRuleSet` | Ataques web comuns (lista OWASP): XSS, caminhos suspeitos, tamanhos anormais |
| `AWSManagedRulesAmazonIpReputationList` | Bloqueia IPs identificados pela AWS como maliciosos |
| `AWSManagedRulesKnownBadInputsRuleSet` | Bloqueia explorações conhecidas, como Log4j |
| `visibility_config` | Métricas no CloudWatch e amostras das requisições bloqueadas |

O plano Free permite até 5 regras e aqui usamos 3. Fora do plano, esse WAF custaria cerca de US$ 8 por mês.

---

## 6. Plano Free do CloudFront

| Configuração | O que faz |
|---|---|
| `aws_pricingplanmanager_subscription` | Assina o plano de preço fixo do CloudFront |
| `plan_family = "CloudFront"` | Família do plano |
| `plan_tier = "FREE"` | Plano gratuito |
| `resource_arns` | O que entra no plano: a distribuição, o WAF e a zona do Route 53 |

| Incluso por mês | Limite |
|---|---|
| Requisições no CloudFront | 1 milhão |
| Transferência de dados | 100 GB |
| Regras de WAF | 5 |
| Registros na zona do Route 53 | 50 |
| Armazenamento no S3 (créditos) | 5 GB |

| Situação | Sem plano (pagar pelo uso) | Com o plano Free |
|---|---|---|
| Pouco acesso | Centavos + cerca de US$ 8 do WAF + US$ 0,50 da zona | US$ 0 |
| Pico de acesso | A conta sobe junto | Continua US$ 0. Só um uso alto e contínuo pode ter a velocidade reduzida |

**Regras:**
- Cada plano cobre uma distribuição com um domínio principal, e cada conta pode ter até 3 planos Free.
- Contas no "AWS Free Tier" não podem assinar.
- Com o plano ativo, a AWS bloqueia a exclusão da distribuição. No `destroy`, o Terraform cancela a assinatura antes, porque ela depende da distribuição.
- No plano Free, só as políticas gerenciadas de cache e de headers são aceitas. As personalizadas exigem o plano Business.

---

## 7. Deploy automático (GitHub Actions + OIDC)

A cada push na `main` que mude algo em `site/`, o GitHub Actions publica o site sozinho. Ninguém precisa rodar o Terraform para mudar o conteúdo.

### Como a autenticação funciona (OIDC)

Nenhuma chave de acesso da AWS fica guardada no GitHub. A cada execução:

| Passo | Quem | O que acontece |
|---|---|---|
| 1 | GitHub | Emite um token assinado dizendo "sou o workflow do repositório X, na branch main". Ele vale minutos |
| 2 | AWS (STS) | Confere a assinatura com o provedor OIDC cadastrado e as condições do papel (`aud` e `sub`) |
| 3 | AWS (STS) | Entrega credenciais temporárias do papel `portfolio-gabriel-github-deploy`, válidas por até 1 hora |
| 4 | Workflow | Usa essas credenciais para enviar os arquivos e limpar o cache. Depois elas expiram sozinhas |

**Recursos no Terraform ([`github-actions.tf`](../infra/github-actions.tf)):**

| Recurso | O que faz |
|---|---|
| `aws_iam_openid_connect_provider.github` | Cadastra o GitHub (`token.actions.githubusercontent.com`) como emissor de identidade confiável. Só pode existir um por conta |
| `data.aws_iam_policy_document.github_trust` | Quem pode assumir o papel: só tokens com `aud = sts.amazonaws.com` e `sub = repo:Gabriel-OliveiraTech@92640958/Portfolio-Gabriel@1491579748:ref:refs/heads/main` |
| `aws_iam_role.github_deploy` | O papel que o workflow assume, com sessão máxima de 1 hora |
| `aws_iam_role_policy.github_deploy` | O que o papel pode fazer (tabela abaixo) |

| Permissão | Recurso | Para quê |
|---|---|---|
| `s3:ListBucket` | Bucket do site | Comparar o que já está lá |
| `s3:PutObject`, `s3:DeleteObject` | Arquivos do bucket do site | Enviar e apagar arquivos |
| `cloudfront:CreateInvalidation`, `cloudfront:GetInvalidation` | Só esta distribuição | Limpar o cache e esperar terminar |

**Segurança:** a condição `sub` impede que outro repositório, um fork ou outra branch assumam o papel. O GitHub inclui no `sub` os **IDs numéricos** do dono e do repositório, que nunca mudam: se alguém apagar o repositório e criar outro com o mesmo nome, o ID será outro e a AWS recusa. A comparação é exata (`StringEquals`), então o formato precisa bater letra por letra. Se o deploy falhar com *Not authorized to perform sts:AssumeRoleWithWebIdentity*, compare o `sub` recebido (no CloudTrail, evento `AssumeRoleWithWebIdentity`) com o do papel. E mesmo que o papel fosse usado indevidamente, ele só consegue mexer nos arquivos do site: não altera o CloudFront, o WAF, o DNS nem o IAM.

### O workflow ([`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml))

| Parte | O que faz |
|---|---|
| `on.push.branches: [main]` + `paths` | Dispara só em push na `main` que mude `site/`, o script ou o próprio workflow. Mudar só um `.tf` ou um `.md` não dispara |
| `on.workflow_dispatch` | Botão "Run workflow" na aba Actions, para publicar manualmente |
| `permissions` | `id-token: write` para pedir o token OIDC e `contents: read` para ler o código. Nada além disso |
| `concurrency` | Se dois pushes chegarem juntos, um deploy espera o outro |
| `actions/checkout@<hash> # v7.0.1` | Baixa o código do repositório na máquina do GitHub. `persist-credentials: false` não guarda o token do GitHub no disco, porque o deploy não faz push |
| `aws-actions/configure-aws-credentials@<hash> # v6.3.2` | Faz a troca OIDC (passos 1 a 3) usando `vars.AWS_ROLE_ARN` |
| `scripts/deploy-site.sh` | Envia os arquivos e limpa o cache |

**Actions fixadas pelo hash do commit:**

| | Tag (`@v7`) | Hash (`@3d3c42e...`) |
|---|---|---|
| Pode mudar sem você saber | Sim: o dono da action pode mover a tag | Não: o hash identifica um código exato |
| Risco | Se a action for comprometida, o código novo roda no seu deploy com acesso ao token OIDC (caso real: `tj-actions/changed-files`, em março de 2025) | Só roda o código que você aprovou |
| Atualização | Automática | Pelo Dependabot (abaixo) |

As versões usadas rodam no Node.js 24. O Node.js 20 está sendo descontinuado nos runners do GitHub.

**Dependabot ([`.github/dependabot.yml`](../.github/dependabot.yml)):** toda semana confere se saiu versão nova das actions. Se saiu, abre um pull request com o hash novo. Antes de aprovar, leia as notas de lançamento da action.

**Variáveis do repositório** (GitHub → Settings → Secrets and variables → Actions → aba **Variables**). Não são segredos, mas ficam fora do código:

| Variável | De onde vem |
|---|---|
| `AWS_ROLE_ARN` | `terraform output github_actions_role_arn` |
| `SITE_BUCKET` | `terraform output bucket_name` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `terraform output distribution_id` |

### O script ([`scripts/deploy-site.sh`](../scripts/deploy-site.sh))

| Etapa | O que faz |
|---|---|
| 1. Checagem | Recusa extensões sem Content-Type definido, para nenhum arquivo ir como "genérico" |
| 2. Envio | `aws s3 cp` por extensão, com o Content-Type e o Cache-Control certos. O HTML vai por último, para a página nova só chegar quando os arquivos dela já estiverem lá |
| 3. Limpeza | `aws s3 sync --delete` apaga do bucket o que não existe mais em `site/` |
| 4. Cache | Cria a invalidação `/*` no CloudFront e espera terminar |

Arquivos `_*-test.html` (páginas de teste locais) nunca são enviados. O script também roda na sua máquina:

```bash
AWS_PROFILE=Gabriel_Cloud scripts/deploy-site.sh "$(terraform -chdir=infra output -raw bucket_name)" "$(terraform -chdir=infra output -raw distribution_id)"
```

**Content-Type:** sem ele, os arquivos iriam como `application/octet-stream`. O navegador baixaria o HTML em vez de exibir, e bloquearia CSS e JS por causa do header `X-Content-Type-Options: nosniff`. O `charset=utf-8` garante os acentos.

| Extensão | Content-Type |
|---|---|
| `html` / `css` / `js` | `text/html` / `text/css` / `application/javascript` (com `charset=utf-8`) |
| `json` / `txt` | `application/json` / `text/plain; charset=utf-8` |
| `svg` / `png` / `jpg` / `webp` / `ico` | Tipos de imagem correspondentes |
| `pdf` / `woff2` | `application/pdf` / `font/woff2` |

**Cache-Control:**

| Arquivos | No navegador | No CloudFront | Por quê |
|---|---|---|---|
| HTML, CSS, JS, JSON, TXT | Revalida a cada visita (resposta `304` se nada mudou) | 1 dia | Mudam a cada deploy. A invalidação limpa o CloudFront na hora |
| Fontes (`woff2`) | 1 ano, `immutable` | 1 ano | Nunca mudam. Para trocar uma fonte, mude também o nome do arquivo |
| Imagens e PDF | 1 dia | 1 dia | Mudam pouco |

| Parte do Cache-Control | Quem obedece | Significado |
|---|---|---|
| `public` | Todos | Pode ser guardado por navegador e CDN |
| `max-age=N` | Navegador | Guarda por N segundos |
| `s-maxage=N` | Só o CloudFront | Guarda por N segundos, ignorando o `max-age` |
| `must-revalidate` | Navegador | Ao vencer, precisa perguntar ao servidor antes de usar |
| `immutable` | Navegador | Nunca pergunta, porque o arquivo não muda |

As primeiras 1.000 invalidações por mês são gratuitas, e `/*` conta como uma só.

---

## 8. Domínio

| Recurso | O que faz |
|---|---|
| `data.aws_route53_zone` | Lê a zona que já existe no Route 53. Não cria nem altera |
| `data.aws_acm_certificate` | Lê o certificado já emitido (`ISSUED`) em us-east-1. Se houver mais de um, pega o mais recente |
| `aws_route53_record` (A e AAAA) | Liga o domínio ao CloudFront: A para IPv4, AAAA para IPv6 |
| `allow_overwrite = true` | Se já existir um registro (ex.: de uma distribuição antiga), ele é substituído sem erro |

Tudo isso só existe com `domain_name` preenchido (`count`/`for_each` com `local.use_domain`). O padrão já é `gabrieloliveira-cloud.com.br`. Para testar sem domínio, use `domain_name = ""` no `terraform.tfvars`.

---

## 9. Variáveis

Valores de quem usa o código, preenchidos no `terraform.tfvars`.

| Variável | Padrão | O que faz |
|---|---|---|
| `region` | `us-east-1` | Região do bucket |
| `aws_profile` | `null` | Perfil do AWS CLI (`null` = credenciais padrão) |
| `bucket_prefix` | `portfolio-gabriel` | Começo do nome do bucket e do WAF |
| `price_class` | `PriceClass_All` | Pontos de presença usados |
| `domain_name` | `gabrieloliveira-cloud.com.br` | Domínio do site. Vazio = usa o `*.cloudfront.net` |
| `hosted_zone_name` | `gabrieloliveira-cloud.com.br` | Zona do Route 53 que contém o domínio |
| `github_repository` | `Gabriel-OliveiraTech@92640958/Portfolio-Gabriel@1491579748` | Repositório autorizado a publicar pelo GitHub Actions, no formato do token OIDC (`dono@id/nome@id`) |

**Variable ou locals?**

| O valor pertence a... | Use | Exemplos |
|---|---|---|
| Quem usa o código: cada pessoa ou ambiente coloca o seu | `variable` | domínio, perfil, região |
| O próprio código: regra técnica, cálculo ou expressão repetida | `locals` | `use_domain` |

---

## 10. Saídas

| Output | Para que serve |
|---|---|
| `site_url` | URL final: o domínio, ou o `*.cloudfront.net` se não houver domínio |
| `bucket_name` | Nome gerado do bucket. Vai na variável `SITE_BUCKET` do GitHub |
| `distribution_id` | ID da distribuição. Vai na variável `CLOUDFRONT_DISTRIBUTION_ID` do GitHub |
| `github_actions_role_arn` | Papel do deploy. Vai na variável `AWS_ROLE_ARN` do GitHub |

---

## 11. Bootstrap do state remoto

O state é o arquivo em que o Terraform anota tudo o que criou. Sem ele, o Terraform "esquece" os recursos e tenta criá-los de novo. Guardar o state em um bucket S3 protege contra a perda do computador e permite rodar o Terraform de outra máquina.

O bucket do state não pode ser criado pelo próprio projeto que guarda o state nele (problema do ovo e da galinha). Por isso existe um Terraform separado em [`infra/bootstrap/`](../infra/bootstrap), rodado uma vez só.

| Recurso | O que faz |
|---|---|
| `aws_s3_bucket` | Cria o bucket `gabrieloliveira-cloud-tfstate` |
| `lifecycle { prevent_destroy = true }` | Impede que um `terraform destroy` apague o bucket e todo o histórico do state |
| `aws_s3_bucket_public_access_block` | Bloqueia todo acesso público |
| `aws_s3_bucket_ownership_controls` | Desliga as ACLs |
| `aws_s3_bucket_server_side_encryption_configuration` | Criptografia AES256. O state pode conter dados sensíveis dos recursos |
| `aws_s3_bucket_versioning` | Guarda as versões anteriores do state, para voltar se algo der errado |
| `aws_s3_bucket_lifecycle_configuration` | Mantém as 10 versões antigas mais recentes por 90 dias e limpa uploads incompletos depois de 7 dias |
| `aws_s3_bucket_policy` (`DenyInsecureTransport`) | Recusa qualquer acesso sem HTTPS |

| Configuração do backend | O que faz |
|---|---|
| `bucket = "gabrieloliveira-cloud-tfstate"` | Bucket criado pelo bootstrap |
| `key = "portfolio/terraform.tfstate"` | Caminho do state dentro do bucket. Outros projetos podem usar o mesmo bucket com outra `key` |
| `use_lockfile = true` | Trava nativa do S3 (Terraform 1.10+): impede duas execuções ao mesmo tempo, sem precisar de DynamoDB |

| Variável do bootstrap | Padrão | O que faz |
|---|---|---|
| `region` | `us-east-1` | Região do bucket do state |
| `aws_profile` | `null` | Perfil do AWS CLI |
| `state_bucket_name` | `gabrieloliveira-cloud-tfstate` | Nome do bucket, único no mundo |

**Ordem de execução:**

| Passo | Comando | Onde |
|---|---|---|
| 1 | `terraform init` e `terraform apply -var aws_profile=Gabriel_Cloud` | `infra/bootstrap/` |
| 2 | Conferir o bloco `backend "s3"` (já ativo no código) | `infra/main.tf` |
| 3 | `terraform init` (ou `terraform init -migrate-state`, se já houver state local) | `infra/` |
| 4 | `terraform plan` e `terraform apply` | `infra/` |

O state do próprio bootstrap fica local (`infra/bootstrap/terraform.tfstate`, fora do Git). Como ele só tem um bucket protegido contra exclusão, perder esse arquivo não afeta o site.

---

## 12. Custo

Estimativa feita a partir do código e das tabelas de preço da AWS, não da fatura real. Para conferir, use o Cost Explorer.

| Recurso | Custo por mês |
|---|---|
| CloudFront (distribuição) | US$ 0 no plano Free (seção 6): 1 milhão de requisições e 100 GB de tráfego, sem cobrança por excesso |
| WAF (3 regras gerenciadas) | US$ 0 no plano. Fora dele, cerca de US$ 8 |
| Zona do Route 53 | US$ 0 no plano. Fora dele, US$ 0,50. Consultas de alias para o CloudFront são sempre grátis |
| S3 do site (cerca de 1,6 MB, com até 5 versões antigas) | Coberto pelos 5 GB de créditos do plano. Fora dele, menos de US$ 0,01 |
| S3 do state do Terraform (seção 11) | Alguns KB, menos de US$ 0,01 |
| Certificado do ACM | Grátis (certificado público) |
| IAM, provedor OIDC e papel do deploy | Grátis |
| Invalidações do CloudFront (a cada deploy) | Grátis até 1.000 caminhos por mês |
| Métricas do WAF no CloudWatch | Grátis (métricas publicadas pela própria AWS) |
| GitHub Actions | Grátis em repositório público. Em privado, cabe nos 2.000 minutos por mês gratuitos |
| Domínio `.com.br` | Cerca de R$ 40 por ano, pago fora da AWS (registro do domínio) |

| Situação | Total |
|---|---|
| Com o plano Free | Cerca de US$ 0 por mês na AWS + cerca de R$ 40 por ano do domínio |
| Sem o plano Free | Cerca de US$ 8,50 a 9 por mês, quase tudo do WAF |

O plano Free é o que mantém o custo em zero: cancelar a assinatura (`aws_pricingplanmanager_subscription`) faz o WAF passar a ser cobrado na hora. Um pico de acessos não gera cobrança; no máximo, um uso alto e contínuo pode ter a velocidade reduzida.

---

## Comandos

| Comando | O que faz | Altera a AWS? |
|---|---|---|
| `terraform fmt -check -recursive` | Confere a formatação | Não |
| `terraform validate` | Confere sintaxe e referências | Não |
| `terraform plan` | Mostra o que seria criado ou alterado | Não |
| `terraform apply` | Cria ou altera os recursos | Sim |
| `terraform output` | Mostra a URL, o bucket, o ID da distribuição e o papel do deploy | Não |
| `scripts/deploy-site.sh <bucket> <distribuição>` | Publica o conteúdo de `site/` (o mesmo que o GitHub Actions faz) | Sim (só os arquivos do site) |

Para conferir de qual ponto de presença o site foi servido (`GRU` = São Paulo):

```bash
curl -sI https://gabrieloliveira-cloud.com.br | grep -i x-amz-cf-pop
```
