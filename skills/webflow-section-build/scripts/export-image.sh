#!/bin/bash
# Xuất node ảnh Figma ở ×2, nén webp (mặc định) hoặc avif, in đường dẫn, kích thước, md5.
# Dùng: export-image.sh <nodeId> <tên-file-không-đuôi> [webp|avif] [outDir=/tmp/wf-img]
set -e
ID="$1"; NAME="$2"; FMT="${3:-webp}"; OUT="${4:-/tmp/wf-img}"
[ -z "$NAME" ] && { echo "usage: $0 <nodeId> <name> [webp|avif] [outDir]"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$OUT"
PY=~/.cache/act-pil/bin/python
[ -x "$PY" ] || { python3 -m venv ~/.cache/act-pil && ~/.cache/act-pil/bin/pip -q install pillow; }
if ! "$D/figma.sh" export-png --node "$ID" --scale 2 --out "$OUT/$NAME.png" >/dev/null 2>&1; then
  # id lớp con trong instance (I…;…) không qua được export-png → exportAsync
  printf "const n=await figma.getNodeByIdAsync('%s'); return figma.base64Encode(await n.exportAsync({format:'PNG',constraint:{type:'SCALE',value:2}}));" "$ID" > "$OUT/.exp.js"
  "$D/figma.sh" exec-js "$OUT/.exp.js" --timeout 120000 2>/dev/null | python3 -c "import json,sys,base64; d=json.load(sys.stdin); sys.exit(print(d) or 1) if 'result' not in d else open('$OUT/$NAME.png','wb').write(base64.b64decode(d['result']))" || exit 1
fi
"$PY" -I - "$OUT/$NAME.png" "$OUT/$NAME.$FMT" "$FMT" <<'PY'
import sys
from PIL import Image
src, dst, fmt = sys.argv[1:4]
im = Image.open(src)
im = im.convert('RGBA') if 'A' in im.getbands() else im.convert('RGB')
im.save(dst, fmt.upper(), quality=80 if fmt == 'webp' else 60, method=6) if fmt == 'webp' else im.save(dst, 'AVIF', quality=60)
print(f'{dst} {im.size[0]}x{im.size[1]}')
PY
echo "bytes $(stat -f%z "$OUT/$NAME.$FMT")  md5 $(md5 -q "$OUT/$NAME.$FMT")"
