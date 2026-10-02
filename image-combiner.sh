#!/bin/bash
# image-combiner.sh — macOS native (sips + Automator)
# Single A4 page. Portrait: up to 5x7 grid. Landscape: up to 7x5.
set -euo pipefail
cd "$(dirname "$0")"

# ---------- Config ----------
DPI=300
MARGIN_PX=60
GAP_PX=20
BG="white"
# OUTPUT="$(basename "$(pwd)").pdf"
OUTPUT="compiled_images_a4.pdf"



PAGE_W=2480
PAGE_H=3508

# ---------- Orientation ----------
read -r -p "Portrait or landscape? [p/l]: " ORIENT
case "$ORIENT" in
  p|P|portrait)  W=$PAGE_W; H=$PAGE_H; MAX_COLS=5; MAX_ROWS=7 ;;
  l|L|landscape) W=$PAGE_H; H=$PAGE_W; MAX_COLS=7; MAX_ROWS=5 ;;
  *) echo "Enter p or l"; exit 1 ;;
esac
echo "📄 Output: $OUTPUT  (${W}x${H} @ ${DPI}dpi, max grid ${MAX_COLS}x${MAX_ROWS})"

# ---------- Deps ----------
command -v sips >/dev/null || { echo "❌ sips missing"; exit 1; }
JOIN="/System/Library/Automator/Combine PDF Pages.action/Contents/MacOS/join"
[ -x "$JOIN" ] || { echo "❌ Automator PDF join tool not found"; exit 1; }

mkdir -p _work && rm -rf _work/*

# ---------- Collect sources ----------
shopt -s nullglob
SOURCES=()

HTML=""
for f in *.html; do HTML="$f"; break; done

if [ -n "$HTML" ]; then
  echo "🌐 Found HTML: $HTML — extracting base64 images..."
  mkdir -p _work/src
  python3 - "$HTML" "_work/src" <<'PY'
import sys, re, base64, os, html
html_path, outdir = sys.argv[1], sys.argv[2]
data = open(html_path, 'r', encoding='utf-8', errors='ignore').read()
pat = re.compile(r'<img[^>]+src=["\']data:image/([a-zA-Z0-9+.-]+);base64,([^"\']+)["\']', re.I)
matches = pat.findall(data)
print(f"   found {len(matches)} base64 image(s)")
for i, (ext, b64) in enumerate(matches):
    ext = 'jpg' if ext.lower() == 'jpeg' else ext.lower()
    b64 = re.sub(r'\s+', '', html.unescape(b64))
    p = os.path.join(outdir, f"src_{i:04d}.{ext}")
    open(p, 'wb').write(base64.b64decode(b64))
PY
  while IFS= read -r -d '' f; do
    SOURCES+=("$f")
  done < <(find _work/src -type f -print0 | sort -z)
else
  BASE=""
  for f in *.png *.jpg *.jpeg; do
    [[ ! "$f" =~ \( ]] && BASE="${f%.*}" && break
  done
  if [ -n "$BASE" ]; then
    SOURCES+=("$BASE".*)
    NUMBERED=()
    for f in "$BASE"\(*.png "$BASE"\(*.jpg "$BASE"\(*.jpeg; do
      NUMBERED+=("$f")
    done
    while IFS= read -r -d '' f; do
      SOURCES+=("$f")
    done < <(printf '%s\0' "${NUMBERED[@]}" | sort -zV)
  fi
fi

COUNT=${#SOURCES[@]}
if [ "$COUNT" -eq 0 ]; then
  echo "❌ No source images found"
  exit 1
fi
echo "🖼  Total images: $COUNT"

# ---------- Fit grid within MAX_COLS x MAX_ROWS ----------
BEST_COLS=$MAX_COLS
BEST_ROWS=$MAX_ROWS
BEST_SCORE=999999

for c in $(seq 1 $MAX_COLS); do
  r=$(( (COUNT + c - 1) / c ))
  if [ "$r" -le "$MAX_ROWS" ]; then
    empty=$(( c * r - COUNT ))
    diff=$(( c > r ? c - r : r - c ))
    score=$(( empty * 100 + diff ))
    if [ "$score" -lt "$BEST_SCORE" ]; then
      BEST_SCORE=$score
      BEST_COLS=$c
      BEST_ROWS=$r
    fi
  fi
done

COLS=$BEST_COLS
ROWS=$BEST_ROWS
FIT=$(( COLS * ROWS ))

if [ "$COUNT" -gt "$FIT" ]; then
  echo "⚠️  $COUNT images > grid capacity ($FIT). Truncating to first $FIT."
fi

# ---------- Tile size ----------
USABLE_W=$((W - 2 * MARGIN_PX))
USABLE_H=$((H - 2 * MARGIN_PX))
TILE_W=$(( (USABLE_W - (COLS - 1) * GAP_PX) / COLS ))
TILE_H=$(( (USABLE_H - (ROWS - 1) * GAP_PX) / ROWS ))
TILE=$(( TILE_W < TILE_H ? TILE_W : TILE_H ))

echo "📐 Grid: ${COLS}x${ROWS}  Tile: ${TILE}px  Capacity: $FIT"

# ---------- Normalize tiles ----------
mkdir -p _work/tiles
i=0
for src in "${SOURCES[@]}"; do
  [ "$i" -ge "$FIT" ] && break
  out=$(printf "_work/tiles/tile_%05d.png" "$i")
  sips --resampleHeightWidthMax "$TILE" "$src" --out "$out" >/dev/null 2>&1
  sips --padToHeightWidth "$TILE" "$TILE" --padColor FFFFFF "$out" >/dev/null 2>&1
  i=$((i + 1))
done

# ---------- Ensure Pillow (PEP 668-safe local venv) ----------
VENV="_work/venv"
PYBIN=""

if python3 -c "import PIL" 2>/dev/null; then
  PYBIN="python3"
else
  if [ ! -x "$VENV/bin/python" ]; then
    echo "🔧 Creating local venv and installing Pillow..."
    python3 -m venv "$VENV"
    "$VENV/bin/python" -m pip install --quiet --upgrade pip
    "$VENV/bin/python" -m pip install --quiet Pillow
  fi
  PYBIN="$VENV/bin/python"
fi

# ---------- Compose single page ----------
"$PYBIN" - "$W" "$H" "$COLS" "$ROWS" "$TILE" "$MARGIN_PX" "$GAP_PX" "$BG" <<'PY'
import sys, os
from PIL import Image

W,H,COLS,ROWS,TILE,MARGIN,GAP,BG = (
    int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]),
    int(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7]), sys.argv[8]
)

tiles = sorted(f for f in os.listdir("_work/tiles") if f.startswith("tile_"))
print(f"   composing {len(tiles)} tile(s) into {COLS}x{ROWS} grid")

page = Image.new("RGB", (W, H), BG)

used_w = COLS * TILE + (COLS - 1) * GAP
used_h = ROWS * TILE + (ROWS - 1) * GAP
offset_x = (W - used_w) // 2
offset_y = (H - used_h) // 2

for k, fname in enumerate(tiles):
    col = k % COLS
    row = k // COLS
    x = offset_x + col * (TILE + GAP)
    y = offset_y + row * (TILE + GAP)
    t = Image.open(os.path.join("_work/tiles", fname)).convert("RGB")
    if t.size != (TILE, TILE):
        t = t.resize((TILE, TILE), Image.LANCZOS)
    page.paste(t, (x, y))

os.makedirs("_work/pages", exist_ok=True)
page.save("_work/pages/page_000.png", "PNG", dpi=(300, 300))
print("   -> _work/pages/page_000.png")
PY

# ---------- PNG → PDF ----------
sips -s format pdf -s dpiHeight "$DPI" -s dpiWidth "$DPI" \
     "_work/pages/page_000.png" \
     --out "_work/page_000.pdf" >/dev/null 2>&1

cp "_work/page_000.pdf" "$OUTPUT"

rm -rf _work

echo "✅ Done: $OUTPUT"
echo "📦 Size: $(du -h "$OUTPUT" | cut -f1)"