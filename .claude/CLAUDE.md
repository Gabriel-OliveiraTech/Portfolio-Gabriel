# Regras do projeto

## 1. Manter a documentação em dia

Sempre que algum arquivo do projeto for alterado, verificar se os arquivos Markdown precisam ser atualizados, e atualizar os que precisarem na mesma tarefa.

| Arquivo | Atualizar quando mudar... |
|---|---|
| `README.md` | Arquitetura, serviços usados, funcionalidades do site, estrutura de pastas, comandos para rodar ou publicar, notas do Lighthouse, próximos passos |
| `docs/infraestrutura.md` | Qualquer `.tf` em `infra/`: recursos, configurações, locals, variáveis (inclusive valores padrão), outputs, regras do WAF ou do plano. Também `scripts/deploy-site.sh` (tipos de arquivo, cache) e `.github/workflows/deploy.yml` |
| `docs/certificacoes.md` | `site/certs.js` ou o formato de `site/data/certs.json`: campos, cores, regras do contador e do roadmap |
| `CHECKLIST.md` (local, fora do Git) | Uma tarefa do checklist foi concluída ou surgiu uma nova |

Ao terminar, dizer quais arquivos Markdown foram atualizados, ou que nenhum precisou de atualização.

## 2. Terraform

- Nunca rodar `terraform apply` ou `terraform destroy` sem aprovação explícita do usuário. Eles alteram a conta AWS e podem gerar custo.
- Depois de alterar qualquer `.tf`, rodar `terraform fmt` e `terraform validate` em `infra/`.

## 3. Git

- Fazer commit e push só quando o usuário pedir.

## 4. Idioma e formato

- Responder e escrever documentação em português (PT-BR).
- Explicações técnicas (código, Terraform, infraestrutura) separadas por bloco, em tabela: `Recurso | O que faz`, com um parágrafo curto de destaque no fim.

## 5. Site bilíngue

- Todo texto visível do site deve existir em PT e EN: o texto em PT fica no `site/index.html` com `data-i18n="chave"`, e a tradução vai no dicionário `EN` do `site/main.js`.
- Textos de certificações e roadmap ficam no `site/data/certs.json`, com `pt` e `en`.

## 6. Dados pessoais

- Nunca colocar telefone ou outros dados pessoais no texto do site, na documentação ou no repositório.
- Única exceção aprovada: o currículo em PDF (`site/assets/curriculo.pdf`), que mostra o telefone.
