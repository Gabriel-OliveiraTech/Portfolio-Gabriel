#!/usr/bin/env bash
# Gera a imagem de prévia do link (Open Graph), 1200 x 630, a partir da home do site em PT.
# Uso, na raiz do projeto: scripts/og-image.sh
# Precisa de: python3 com Pillow e google-chrome.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/site/assets/og-image.jpg"
PORT="${PORT:-8765}"
TMP="$(mktemp -d)"

python3 -m http.server "$PORT" --directory "$ROOT/site" >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null; rm -rf "$TMP"' EXIT
sleep 1

# Idioma PT e sem animações, para o hero aparecer completo no primeiro quadro.
LANGUAGE=pt_BR google-chrome --headless=new --disable-gpu --hide-scrollbars \
  --lang=pt-BR --accept-lang=pt-BR --force-prefers-reduced-motion \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=5000 \
  --user-data-dir="$TMP/chrome" --screenshot="$TMP/og.png" "http://localhost:$PORT/" 2>/dev/null

python3 -c "from PIL import Image; Image.open('$TMP/og.png').convert('RGB').save('$OUT', quality=88, optimize=True, progressive=True)"
echo "Gerado: $OUT"
echo "Lembrete: aumente o ?v= de og:image e twitter:image em site/index.html (cache do LinkedIn)."
