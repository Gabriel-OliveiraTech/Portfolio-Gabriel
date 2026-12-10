# Checklist do portfólio

Objetivo: posicionar o site para vagas de **Arquiteto de Soluções / Cloud Engineer**.

Legenda: `[ ]` a fazer · `[x]` feito · 👤 = precisa de algo seu (informação, decisão ou aprovação)

---

## 1. Publicar o site

- [ ] 👤 Aprovar e rodar o `terraform apply` (S3 privado + CloudFront com OAC). Custo estimado: centavos por mês com pouco tráfego
- [ ] Testar o site publicado: HTTPS, rotas, download do currículo e cache
- [ ] Rodar o Lighthouse de novo na URL do CloudFront
- [ ] Criar a imagem de prévia para compartilhamento (Open Graph: título, descrição e imagem), para o link aparecer bonito no LinkedIn
- [ ] 👤 Domínio próprio (ex.: `gabrieloliveira.dev`): registrar o domínio e preencher `domain_name` e `hosted_zone_name` no `terraform.tfvars`. Custo: cerca de US$ 12–15 por ano + US$ 0,50 por mês da zona no Route 53
- [x] Versionar o projeto no Git (repositório local, branch `main`)
- [x] Repositório no GitHub: [Portfolio-Gabriel](https://github.com/Gabriel-OliveiraTech/Portfolio-Gabriel)
- [ ] Deploy automático com GitHub Actions + OIDC (sem chaves fixas): a cada push, publica no S3 e invalida o cache do CloudFront
- [x] Linkar o repositório no card "Este portfólio"
- [ ] Divulgar: colocar o link no perfil e no "Destaque" do LinkedIn, no README do GitHub e no currículo

## 2. Mostrar raciocínio de arquiteto (prioridade) - `No momento, não será necessário realizar essa seção, mas ela está aqui para referência futura.` 

- [ ] **Estudos de case.** Para cada um: problema → requisitos → diagrama → decisões e trocas → custo estimado → resultado
  - [ ] 👤 Escolher o primeiro projeto (sugestões: Pipeline CI/CD, Route 53 multi-região, ECS com Terraform)
  - [ ] Criar o modelo de página de estudo de case (PT/EN)
  - [ ] Estudo de case 1
  - [ ] Estudo de case 2
  - [ ] Estudo de case 3
  - [ ] Botão "Ler estudo de case" nos cards correspondentes
- [ ] **Pilares do Well-Architected e custo nos cards**
  - [ ] Indicadores dos pilares atendidos em cada projeto (Segurança, Confiabilidade, Eficiência de desempenho, Custo, Excelência operacional, Sustentabilidade)
  - [ ] 👤 Custo estimado por mês de cada projeto (AWS Pricing Calculator)
- [ ] **Registros de decisão de arquitetura (ADRs)**
  - [ ] ADR 001: Por que S3 + CloudFront com OAC (e não Amplify ou EC2) para este site
  - [ ] ADR 002: Por que Terraform (e não CloudFormation/CDK) neste projeto
  - [ ] Lista de ADRs no site

## 3. Mostrar trajetória

- [x] **Roadmap de estudos**: metas definidas (1. AWS SA Professional · 2. FinOps Certified Practitioner · 3. Terraform Associate · 4. CKA)
- [x] Seção de roadmap no site (seção 03, depois das certificações)
- [x] Roadmap e certificações gerados a partir de `site/data/certs.json` (você atualiza sozinho; guia em `docs/certificacoes.md`)
- [ ] 👤 A cada certificação conquistada: trocar `"status": "goal"` por `"earned"` no `certs.json` (ver o guia)
- [x] Revisar as descrições dos cards do roadmap (campo `goal`, em PT e EN, no `site/data/certs.json`)
  - [x] AWS Certified Solutions Architect – Professional
  - [x] FinOps Certified Practitioner
  - [x] Terraform Associate
  - [x] CKA – Certified Kubernetes Administrator
- [x] Meta da FinOps Foundation confirmada: **FinOps Certified Practitioner** (nível foundation)

## 4. Credibilidade

- [x] **Recomendações do LinkedIn**: seção 05 com trechos de Gustavo Barros, Roberto Lima e Rafael Artioli
- [x] Avisar Gustavo, Roberto e Rafael que os trechos estão no portfólio (cortesia)
- [ ] **"Como este site funciona"**: diagrama da arquitetura do próprio portfólio (S3, CloudFront, OAC, Terraform, CI/CD) + nota do Lighthouse

## 5. Opcional

- [x] Revisar os textos dos 6 cards novos (CI/CD, Route 53, SAM, CloudWatch, SQL Server → RDS, Azure Storage)
- [x] Repositórios no GitHub para os labs que ainda não têm link
- [x] Ajustes no fundo de arquitetura: mantido como está (corrigida só a intensidade no celular)
- [x] Corrigir o "Pepiline" no diagrama de CI/CD (diagrama refeito)

## 6. Atividades futuras

Ideias guardadas para depois, sem prioridade no momento.

- [ ] **Seção "Aprendizados"**: notas curtas (problema resolvido, lição aprendida, dica de prova)
  - [ ] Criar a estrutura da seção (PT/EN)
  - [ ] 👤 Escrever as 3 primeiras notas

---

## ✅ Já feito

- [x] Site estático bilíngue (PT/EN) com Sobre, Experiência, Projetos, Certificações e Contato
- [x] Infraestrutura em Terraform: S3 privado + CloudFront com OAC, headers de segurança e cache por tipo de arquivo
- [x] Foto de perfil, logo e favicon
- [x] Certificações com selos oficiais e links de verificação (Credly, Microsoft Learn, Oracle, FinOps)
- [x] 16 projetos com filtros por categoria, carrossel e diagramas ampliáveis
- [x] Fundo animado com diagrama de arquitetura cloud
- [x] Selo de disponibilidade com ondas de radar
- [x] Roadmap de estudos com as próximas 4 certificações
- [x] Seção de recomendações (LinkedIn)
- [x] Currículo em PDF para download
- [x] Fontes hospedadas no próprio site (sem Google Fonts)
- [x] Lighthouse com 100 em Desempenho, Acessibilidade, Boas práticas e SEO (celular e desktop)
- [x] Acessibilidade: navegação por teclado, leitor de tela e modo de movimento reduzido
- [x] Texto secundário mais claro (contraste 10,4:1) para melhor leitura
