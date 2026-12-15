#!/usr/bin/env bash
# Publica o conteúdo de site/ no bucket S3 e limpa o cache do CloudFront.
# Usado pelo GitHub Actions (.github/workflows/deploy.yml) e também pode rodar na sua máquina:
#
#   AWS_PROFILE=Gabriel_Cloud scripts/deploy-site.sh <bucket> <distribution-id>
#
# Os valores saem do Terraform: terraform -chdir=infra output bucket_name / distribution_id
set -euo pipefail

BUCKET="${1:?uso: deploy-site.sh <bucket> <distribution-id>}"
DISTRIBUTION_ID="${2:?uso: deploy-site.sh <bucket> <distribution-id>}"
SITE_DIR="$(cd "$(dirname "$0")/../site" && pwd)"

# Arquivos que nunca vão para o site (páginas de teste locais)
EXCLUDE='_*-test.html'

# Content-Type por extensão: o S3 não descobre o tipo sozinho.
# Sem isso o navegador baixaria o HTML em vez de exibir, e bloquearia CSS/JS (header nosniff).
declare -A TYPES=(
  [html]="text/html; charset=utf-8"
  [css]="text/css; charset=utf-8"
  [js]="application/javascript; charset=utf-8"
  [json]="application/json"
  [txt]="text/plain; charset=utf-8"
  [svg]="image/svg+xml"
  [png]="image/png"
  [jpg]="image/jpeg"
  [jpeg]="image/jpeg"
  [webp]="image/webp"
  [ico]="image/x-icon"
  [pdf]="application/pdf"
  [woff2]="font/woff2"
)

# Cache-Control por extensão.
# HTML/CSS/JS/JSON/TXT: o navegador revalida a cada visita (resposta 304 barata); o CloudFront guarda 1 dia
#   (s-maxage) e é limpo pela invalidação no fim deste script.
# Fontes não mudam: 1 ano. O resto (imagens, PDF): 1 dia.
REVALIDATE="public, max-age=0, s-maxage=86400, must-revalidate"
declare -A CACHE=(
  [html]="$REVALIDATE" [css]="$REVALIDATE" [js]="$REVALIDATE" [json]="$REVALIDATE" [txt]="$REVALIDATE"
  [woff2]="public, max-age=31536000, immutable"
)
CACHE_DEFAULT="public, max-age=86400"

# 1. Recusa extensões sem Content-Type definido (evita publicar arquivo como "genérico")
unknown=$(cd "$SITE_DIR" && find . -type f ! -name "$EXCLUDE" | sed -n 's/.*\.\([^./]*\)$/\1/p' | tr 'A-Z' 'a-z' | sort -u |
  while read -r ext; do [[ -n "${TYPES[$ext]:-}" ]] || echo "$ext"; done)
if [[ -n "$unknown" ]]; then
  echo "Extensões sem Content-Type no script: $unknown" >&2
  echo "Inclua-as em TYPES (e em CACHE, se precisar) em scripts/deploy-site.sh." >&2
  exit 1
fi

# 2. Envia por extensão, com o Content-Type e o Cache-Control certos.
#    HTML por último: quando a página nova chega, os arquivos que ela usa já estão lá.
exts=$(printf '%s\n' "${!TYPES[@]}" | grep -vx html | sort; echo html)
for ext in $exts; do
  aws s3 cp "$SITE_DIR/" "s3://$BUCKET/" --recursive --only-show-errors \
    --exclude "*" --include "*.$ext" --exclude "$EXCLUDE" \
    --content-type "${TYPES[$ext]}" \
    --cache-control "${CACHE[$ext]:-$CACHE_DEFAULT}"
done
echo "Arquivos enviados para s3://$BUCKET"

# 3. Apaga do bucket o que não existe mais em site/.
#    --size-only: os arquivos acabaram de ser enviados com o mesmo tamanho, então nada é reenviado aqui.
aws s3 sync "$SITE_DIR/" "s3://$BUCKET/" --delete --size-only --only-show-errors --exclude "$EXCLUDE"

# 4. Limpa o cache do CloudFront e espera terminar
id=$(aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" --query Invalidation.Id --output text)
echo "Invalidação $id criada, aguardando..."
aws cloudfront wait invalidation-completed --distribution-id "$DISTRIBUTION_ID" --id "$id"
echo "Deploy concluído."
