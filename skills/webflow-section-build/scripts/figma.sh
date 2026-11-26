#!/bin/bash
# Gọi figma-agent (DESIGN:OS Bridge) bất kể plugin cài ở profile nào.
FA=$(ls -t ~/.claude-profiles/*/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js ~/.claude/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js 2>/dev/null | head -1)
[ -z "$FA" ] && { echo "figma-agent not found" >&2; exit 1; }
exec node "$FA" "$@"
