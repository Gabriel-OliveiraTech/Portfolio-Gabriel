# Como atualizar certificações e o roadmap

As certificações e o roadmap de estudos do site são montados automaticamente a partir de **um único arquivo**:

```
site/data/certs.json
```

Você só edita esse arquivo. O site cuida do resto:

- monta a lista de certificações e o roadmap (em PT e EN);
- numera as metas e marca a primeira como **"próxima meta"**;
- atualiza o contador **"Nx AWS Certified"** do topo;
- mostra um selo provisório com as iniciais do emissor enquanto não houver imagem.

---

## Os campos de cada certificação

```json
{
  "status": "earned",
  "provider": "aws",
  "kind": "certification",
  "issuer": "AWS",
  "code": "SAP-C02",
  "name": "AWS Certified Solutions Architect – Professional",
  "year": 2027,
  "validUntil": "03/2030",
  "badge": "assets/badges/solutions-architect-professional.webp",
  "verifyUrl": "https://www.credly.com/badges/...",
  "goal": { "pt": "Texto da meta em português.", "en": "Goal text in English." }
}
```

| Campo | Obrigatório | Para que serve |
|---|---|---|
| `status` | sim | `"earned"` = conquistada (vai para a lista) · `"goal"` = meta (vai para o roadmap) |
| `provider` | sim | Define a cor: `aws`, `azure`, `oci`, `gcp`, `finops`, `hashicorp`, `cncf` |
| `kind` | sim | `"certification"` (prova oficial) ou `"badge"` (curso, acreditação). Só `certification` + `aws` entra no contador "Nx AWS Certified" |
| `issuer` | sim | Emissor exibido no card (ex.: `"AWS"`, `"HashiCorp"`) |
| `name` | sim | Nome da certificação |
| `code` | não | Código da prova, aparece no roadmap ao lado do emissor (ex.: `"SAP-C02"`) |
| `year` | conquistada | Ano em que você passou |
| `validUntil` | não | Validade no formato `MM/AAAA`. Se não tiver validade, apague o campo |
| `badge` | não | Caminho da imagem do selo. Sem ela, aparece o selo provisório com as iniciais |
| `verifyUrl` | não | Link de verificação (Credly, Microsoft Learn etc.). Cria o botão "Verificar" |
| `goal` | meta | Texto do card no roadmap, em `pt` e `en`. Ignorado quando a certificação já foi conquistada |

**Ordem:** tudo aparece na ordem do arquivo. As metas seguem essa ordem no roadmap (a primeira é a "próxima meta"), e as conquistadas seguem essa ordem na lista.

---

## Situações comuns

### 1. Passei numa meta do roadmap

1. Abra `site/data/certs.json` e encontre o bloco da certificação.
2. Troque `"status": "goal"` por `"status": "earned"`.
3. Preencha `year`, `validUntil` e `verifyUrl`.
4. (Opcional) Coloque a imagem do selo (veja "Imagem do selo" abaixo) e preencha `badge`.
5. (Opcional) Para que ela apareça no **topo** da lista, mova o bloco inteiro para o início de `"certifications"`.

Pronto: ela sai do roadmap, entra na lista, as metas são renumeradas e o contador é atualizado.

**Se a nova certificação for da AWS** (o "4x AWS Certified" muda), atualize também os textos fixos, que o JSON não alcança:

| Onde | O que mudar |
|---|---|
| `site/index.html`, no `<head>` | O número em `description`, `og:description`, `twitter:description` e `og:image:alt` |
| `site/assets/og-image.jpg` | A imagem de prévia é uma captura da home, então mostra o "4x" antigo. Gere de novo com `scripts/og-image.sh` (na raiz do projeto) e aumente o `?v=` do endereço da imagem em `og:image` e `twitter:image`, senão o LinkedIn continua mostrando a antiga do cache dele |

O Google e o LinkedIn leem esses textos direto do HTML, sem rodar o JavaScript que monta o contador.

### 2. Tirei uma certificação que não estava no roadmap

Copie um bloco de certificação já conquistada, cole onde quer que ela apareça e troque os dados, com `"status": "earned"`.

### 3. Quero incluir uma nova meta

Copie um bloco de meta (`"status": "goal"`), cole na posição de prioridade desejada e troque `issuer`, `name`, `provider`, `code` e os textos de `goal`.

### 4. Mudei a prioridade das metas

Mude a ordem dos blocos com `"status": "goal"` no arquivo.

### 5. Desisti de uma meta

Apague o bloco dela.

---

## Imagem do selo

1. Abra a página do selo (no Credly, por exemplo) e salve a imagem do selo no computador.
2. Coloque a imagem em `site/assets/badges/`, com um nome simples, sem espaços (ex.: `solutions-architect-professional.png`).
3. No JSON, preencha `"badge": "assets/badges/solutions-architect-professional.png"`.

A imagem aparece com 72 × 72 px. PNG, WebP ou SVG funcionam. Prefira arquivos com menos de 50 KB.

---

## Cores dos cards

A cor de cada card (a faixa lateral nas certificações e a faixa do topo, a bolinha e o número no roadmap) vem do campo `provider` `(data/certs.json)`. As cores ficam numa lista no início do `site/certs.js`:

```js
const COLORS = {
  aws: "#f59e0b", azure: "#3b82f6", oci: "#ef4444", gcp: "#34a853",
  finops: "#2dd4bf", hashicorp: "#a78bfa", cncf: "#60a5fa",
};
```

- **Mudar a cor de um emissor:** troque o código da cor. Ex.: `finops: "#22c55e"` deixa o FinOps verde, nas certificações e no roadmap ao mesmo tempo.
- **Emissor novo:** inclua uma linha na lista (ex.: `github: "#e2e8f0",`) e use o mesmo nome no campo `provider` do `certs.json` (`"provider": "github"`). Sem isso, o card usa o laranja padrão do site.
- **Fundo e borda dos cards:** ficam no `site/style.css`. As variáveis `--bg-2` (fundo) e `--line` (borda) mudam todos os cards do site.

Para escolher cores, use um site como o [htmlcolorcodes.com](https://htmlcolorcodes.com). No fundo escuro do site, prefira tons claros e vivos.

---

## Cuidados com o JSON

- Textos sempre entre aspas duplas: `"AWS"`. Números sem aspas: `2027`.
- Uma vírgula entre os campos e entre os blocos, **mas não depois do último**.
- O VS Code sublinha em vermelho quando algo está errado. Para conferir pelo terminal:

  ```bash
  python3 -m json.tool site/data/certs.json > /dev/null && echo "JSON OK"
  ```

- Se o arquivo estiver com erro, o site mostra a mensagem "Não foi possível carregar as certificações." no lugar da lista, e o restante do site continua funcionando.

---

## Conferir antes de publicar

O site precisa de um servidor para ler o JSON. Abrir o `index.html` direto no navegador não funciona para essa parte.

```bash
cd ~/Projects/portfolio/site
python3 -m http.server 8765
```

Abra **http://localhost:8765** e confira a seção de Certificações, nos dois idiomas. Para parar o servidor, use `Ctrl + C`.

## Publicar

```bash
cd ~/Projects/portfolio
git add site/data/certs.json site/assets/badges/
git commit -m "Certificação: <nome>"
git push
```

O GitHub Actions publica o site sozinho em cerca de 1 a 2 minutos. Acompanhe na aba **Actions** do repositório: ✅ verde = publicado, ❌ vermelho = falhou (clique para ver o erro).
