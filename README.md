# Portfólio · Gabriel Andrade de Oliveira

Site pessoal bilíngue (PT/EN) de um Cloud Engineer em direção a Arquiteto de Soluções. O site é estático e fica hospedado na AWS, com toda a infraestrutura escrita em Terraform.

🌐 **Site:** [gabrieloliveira-cloud.com.br](https://gabrieloliveira-cloud.com.br)
💼 **LinkedIn:** [gabrieloliveira-tech](https://www.linkedin.com/in/gabrieloliveira-tech)

---

## Arquitetura

```mermaid
flowchart LR
    U([Visitante]) -->|HTTPS| R53[Route 53<br/>gabrieloliveira-cloud.com.br]
    R53 --> CF[CloudFront<br/>plano Free]
    WAF[AWS WAF<br/>regras gerenciadas] -.protege.-> CF
    ACM[ACM<br/>certificado TLS] -.-> CF
    CF -->|OAC · SigV4| S3[(S3 privado<br/>us-east-1)]
    TF[Terraform] -.provisiona.-> S3
    TF -.-> CF
    TF -.-> WAF
    GH[GitHub Actions] -->|OIDC · s3 cp + invalidação| S3
```

| Camada | Serviço | Decisão |
|---|---|---|
| Hospedagem | **S3 privado** | Sem acesso público. Só o CloudFront lê, via Origin Access Control (OAC) |
| Entrega | **CloudFront** | HTTPS obrigatório, cache por tipo de arquivo, compressão e pontos de presença no Brasil |
| Segurança | **AWS WAF** | Regras gerenciadas da AWS: OWASP comum, reputação de IP e entradas maliciosas conhecidas |
| Domínio | **Route 53 + ACM** | Domínio próprio com certificado TLS 1.2+ |
| Custo | **Plano Free do CloudFront** | Preço fixo de US$ 0 por mês, com CloudFront, WAF e Route 53 inclusos e sem cobrança por excesso |
| IaC | **Terraform** | Infraestrutura como código: bucket, CDN, WAF, DNS, plano e o papel IAM do deploy |
| CI/CD | **GitHub Actions + OIDC** | A cada push em `site/`, publica no S3 e limpa o cache. Sem chaves de acesso guardadas: credenciais temporárias de um papel IAM que só grava no bucket e invalida a distribuição |

Os detalhes de cada recurso estão em [docs/infraestrutura.md](docs/infraestrutura.md).

---

## O site

- **Bilíngue (PT/EN)**, com troca instantânea e sem recarregar a página.
- **Projetos e labs** em carrossel, com filtros por categoria e diagramas de arquitetura ampliáveis.
- **Certificações e roadmap de estudos** gerados a partir de um único arquivo JSON ([guia](docs/certificacoes.md)).
- **Sobre mim** com foto no AWS Summit São Paulo 2025.
- **Recomendações** do LinkedIn, experiência e currículo em PDF.
- **Fundo animado** com um diagrama de arquitetura cloud desenhado em canvas.
- **Prévia ao compartilhar** (Open Graph e Twitter Card): imagem no visual da home, título e descrição no LinkedIn, WhatsApp e Slack.

### Qualidade

| Lighthouse | Celular | Desktop |
|---|---|---|
| Desempenho | 100 | 100 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |

- **Desempenho:** imagens em WebP com tamanhos responsivos, fontes hospedadas no próprio site e nenhuma dependência externa.
- **Acessibilidade:** navegação por teclado, leitor de tela, contraste WCAG AA e respeito ao modo de movimento reduzido.
- **Segurança:** HTML, CSS e JavaScript puros, sem frameworks nem scripts de terceiros. Os dados do JSON nunca viram código (sem `innerHTML`).

---

## Estrutura

```
portfolio/
├── site/                 # o site publicado
│   ├── index.html
│   ├── style.css
│   ├── main.js           # idioma, carrossel, filtros, animações
│   ├── certs.js          # monta certificações e roadmap a partir do JSON
│   ├── bg.js             # fundo animado (canvas)
│   ├── data/certs.json   # fonte única das certificações
│   └── assets/           # imagens, selos, diagramas, fontes, currículo
├── infra/                # Terraform (S3, CloudFront, WAF, Route 53, plano, OIDC)
│   └── bootstrap/        # bucket S3 do state remoto (roda uma vez)
├── scripts/
│   ├── deploy-site.sh    # envia site/ ao S3 com Content-Type e cache, e invalida o CloudFront
│   └── og-image.sh       # gera a imagem de prévia do link (2400 × 1260) a partir de design/og-image.html
├── .github/
│   ├── workflows/deploy.yml  # deploy automático a cada push em site/
│   └── dependabot.yml        # PRs semanais com versões novas das actions
├── docs/                 # guias: infraestrutura e certificações
└── design/               # fontes dos diagramas (draw.io), imagem de prévia (og-image.html) e estudos visuais
```

---

## Como rodar

**Localmente**

```bash
cd site
python3 -m http.server 8765
# abra http://localhost:8765
```

O servidor local é necessário porque o navegador bloqueia a leitura do `certs.json` quando o `index.html` é aberto direto do disco.

**Publicar o conteúdo** (textos, imagens, certificações): basta o `git push` na `main`. O GitHub Actions publica sozinho e o resultado aparece na aba **Actions** do repositório.

**Criar ou mudar a infraestrutura** (arquivos `.tf`):

```bash
# 1. Uma vez só: bucket S3 do state remoto
cd infra/bootstrap
terraform init
terraform apply -var aws_profile=SEU_PERFIL

# 2. Site (state no bucket criado acima)
cd ..
cp terraform.tfvars.example terraform.tfvars   # preencha o perfil da AWS (o domínio já é o padrão)
terraform init
terraform plan
terraform apply

# 3. Uma vez só: copie os outputs para as variáveis do repositório no GitHub
#    (Settings → Secrets and variables → Actions → Variables)
terraform output   # github_actions_role_arn, bucket_name, distribution_id
```

---

## Tecnologias

`AWS` · `S3` · `CloudFront` · `WAF` · `Route 53` · `ACM` · `IAM (OIDC)` · `Terraform` · `GitHub Actions` · `HTML` · `CSS` · `JavaScript`
