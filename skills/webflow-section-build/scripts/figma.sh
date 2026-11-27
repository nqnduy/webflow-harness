#!/bin/bash
# Gọi figma-agent (DESIGN:OS Bridge) bất kể plugin cài ở profile nào.
# figma-agent ghi log (design/figma*.jsonl, design/changes/) vào thư mục đang đứng → chạy từ /tmp/wf-fig
# để log không rơi vào repo (rules §13). Đường dẫn tương đối của tham số được đổi sang tuyệt đối trước khi cd.
FA=$(ls -t ~/.claude-profiles/*/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js ~/.claude/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js 2>/dev/null | head -1)
[ -z "$FA" ] && { echo "figma-agent not found" >&2; exit 1; }
args=()
for a in "$@"; do
  if [[ "$a" != -* && "$a" != /* && ( -e "$a" || "$a" == *.js || "$a" == *.png || "$a" == *.json ) ]]; then a="$PWD/$a"; fi
  args+=("$a")
done
mkdir -p /tmp/wf-fig && cd /tmp/wf-fig || exit 1
exec node "$FA" "${args[@]}"
