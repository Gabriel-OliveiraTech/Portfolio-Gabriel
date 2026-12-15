#!/usr/bin/env bash
# Gera a imagem de prévia do link (Open Graph) em 2x, 2400 x 1260 (nítida em telas de alta densidade), a partir de design/og-image.html
# (mesmo visual do hero da home, com letras grandes para ficar legível no cartão do LinkedIn).
# Uso, na raiz do projeto: scripts/og-image.sh
# Precisa de: python3 com Pillow e google-chrome.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/site/assets/og-image.jpg"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

google-chrome --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
  --force-device-scale-factor=2 --window-size=1200,630 --virtual-time-budget=3000 \
  --user-data-dir="$TMP/chrome" --screenshot="$TMP/og.png" "file://$ROOT/design/og-image.html" 2>/dev/null

python3 -c "from PIL import Image; Image.open('$TMP/og.png').convert('RGB').save('$OUT', quality=90, subsampling=0, optimize=True, progressive=True)"
echo "Gerado: $OUT"
echo "Lembrete: aumente o ?v= de og:image e twitter:image em site/index.html (cache do LinkedIn)."
