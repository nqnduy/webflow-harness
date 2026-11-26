#!/bin/bash
# Đọc một section Figma: mọi lớp con (kích thước thật, xoay, mask, ẩn, màu+biến, chữ, auto-layout),
# cột lưới của khối cấp 1, lớp sát ranh giới section trước/sau, và xuất PNG section.
# Dùng: figma-section.sh <sectionNodeId> [outDir=/tmp/wf-fig]
set -e
ID="$1"; OUT="${2:-/tmp/wf-fig}"; [ -z "$ID" ] && { echo "usage: $0 <nodeId> [outDir]"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$OUT"; SAFE=${ID//:/-}
sed "s/__ID__/$ID/" "$D/figma-section.js" > "$OUT/.sec-$SAFE.js"
"$D/figma.sh" exec-js "$OUT/.sec-$SAFE.js" --timeout 60000 2>/dev/null \
 | python3 -c "import json,sys; d=json.load(sys.stdin); r=d.get('result'); print('\n'.join(r) if isinstance(r,list) else json.dumps(d,indent=1))" \
 | tee "$OUT/sec-$SAFE.txt"
"$D/figma.sh" export-png --node "$ID" --scale 1 --out "$OUT/sec-$SAFE.png" >/dev/null 2>&1 && echo "PNG: $OUT/sec-$SAFE.png"
