#!/bin/bash
# Quét cả trang Figma để lập plan trang (skill webflow-page-intake): section, component, ảnh, khối lặp, form, interaction.
# Dùng: figma-page.sh <pageFrameId> [outDir=/tmp/wf-fig]   (chạy cho cả frame Desktop và Mobile)
set -e
ID="$1"; OUT="${2:-/tmp/wf-fig}"; [ -z "$ID" ] && { echo "usage: $0 <pageFrameId> [outDir]"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$OUT"; SAFE=${ID//:/-}
sed "s/__ID__/$ID/" "$D/figma-page.js" > "$OUT/.page-$SAFE.js"
"$D/figma.sh" exec-js "$OUT/.page-$SAFE.js" --timeout 120000 2>/dev/null \
 | python3 -c "import json,sys; d=json.load(sys.stdin); r=d.get('result'); print('\n'.join(r) if isinstance(r,list) else json.dumps(d,indent=1))" \
 | tee "$OUT/page-$SAFE.txt"
