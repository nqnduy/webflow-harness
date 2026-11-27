#!/bin/bash
# webflow-harness installer (idempotent, an toàn khi chạy lại).
#   ./install.sh                  → symlink skills vào <Claude config>/skills
#   ./install.sh <project-dir>    → thêm: nối .harness/checks của project tới checks/, gitignore, kiểm project
#   ./install.sh --new <dir>      → thêm: chép templates/ vào project mới (không ghi đè file có sẵn)
#   ./install.sh --doctor [dir]   → chỉ kiểm máy (+ project), không sửa gì
# Hướng dẫn đầy đủ: INSTALL.md
set -e
H="$(cd "$(dirname "$0")" && pwd)"
CFG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
ok() { echo "  ✓ $*"; }
warn() { echo "  ✗ $*"; }

MODE=install
case "$1" in
   --new) MODE=new; shift ;;
   --doctor) MODE=doctor; shift ;;
esac
P="$1"
[ -n "$P" ] && P="$(cd "$P" && pwd)"

doctor() {
   echo "Máy:"
   [ -z "$(git -C "$H" status --porcelain)" ] && ok "harness sạch ($(git -C "$H" rev-parse --short HEAD))" || warn "harness còn sửa chưa commit: máy khác sẽ không có"
   [ "$H" = "$HOME/skills/webflow-harness" ] && ok "repo ở ~/skills/webflow-harness" || warn "repo ở $H — CLAUDE.md của project nạp @~/skills/webflow-harness/…, hãy clone/chuyển về đúng chỗ này"
   for c in git node npm python3 curl; do command -v $c >/dev/null && ok "$c" || warn "thiếu $c"; done
   node -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)' 2>/dev/null && ok "node ≥ 22" || warn "node < 22 (figma-agent cần Node 22)"
   for s in "$H"/skills/*/; do n=$(basename "$s"); [ -L "$CFG/skills/$n" ] && ok "skill $n" || warn "skill $n chưa link vào $CFG/skills (chạy ./install.sh)"; done
   FA=$(ls -t "$HOME"/.claude-profiles/*/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js "$CFG"/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/*/cli/dist/figma-agent.js 2>/dev/null | head -1)
   [ -n "$FA" ] && ok "figma-agent: $FA" || warn "chưa cài plugin design-os-figma-plugin (INSTALL.md §3.3)"
   grep -qs '"webflow"' "$HOME/.claude.json" && ok "MCP server webflow trong ~/.claude.json" || echo "  · không thấy MCP server webflow trong ~/.claude.json (bỏ qua nếu dùng connector Webflow của claude.ai)"
   [ -z "$P" ] && return 0
   echo "Project $P:"
   [ -L "$P/.harness/checks" ] && ok ".harness/checks → $(readlink "$P/.harness/checks")" || warn ".harness/checks chưa nối (chạy ./install.sh $P)"
   grep -qs '^\.harness/checks' "$P/.gitignore" && ok ".gitignore có .harness/checks" || warn ".gitignore thiếu .harness/checks"
   grep -qs 'webflow-harness/checks' "$P"/vite.config.* && ok "vite server.fs.allow có checks" || warn "vite.config chưa cho phép đọc checks (INSTALL.md §4.2)"
   grep -qs 'webflow-harness/core/webflow-rules.md' "$P/CLAUDE.md" && ok "CLAUDE.md nạp luật lõi" || warn "CLAUDE.md chưa @import luật lõi"
   grep -qs '"site"' "$P/.harness/config.json" && ok ".harness/config.json" || warn "thiếu .harness/config.json (site + pages)"
   ls "$P"/.claude/rules/*-rules.md >/dev/null 2>&1 && ok "luật project .claude/rules/" || warn "thiếu .claude/rules/<project>-rules.md"
   grep -qs 'hooks/guard.mjs' "$P/.claude/settings.json" && ok "hook guard (PreToolUse)" || warn "chưa cài hook guard trong .claude/settings.json (INSTALL.md §4.5)"
   grep -qs 'hooks/stop-clean.mjs' "$P/.claude/settings.json" && ok "hook stop-clean (gate 13)" || warn "chưa cài hook stop-clean trong .claude/settings.json"
   grep -qs 'hooks/session-start.mjs' "$P/.claude/settings.json" && ok "hook session-start (tự nối checks/skill, báo commit harness)" || warn "chưa cài hook session-start trong .claude/settings.json (chép khối hooks từ templates/.claude/settings.json)"
   [ -d "$P/node_modules" ] || [ ! -f "$P/package.json" ] && ok "node_modules" || warn "chưa npm install"
   grep -qs '"protected"' "$P/.harness/config.json" && ok "config có protected (trang/class bảo vệ)" || echo "  · config chưa có \"protected\" (bỏ qua nếu project không có trang cần bảo vệ)"
   return 0
}

if [ $MODE = doctor ]; then doctor; exit 0; fi

mkdir -p "$CFG/skills"
for s in "$H"/skills/*/; do
   name=$(basename "$s")
   dest="$CFG/skills/$name"
   if [ -e "$dest" ] && [ ! -L "$dest" ]; then echo "skip   $name: $dest có sẵn và không phải symlink"; continue; fi
   ln -sfn "${s%/}" "$dest" && echo "skill  $name → ${s%/}"
done
[ "$H" != "$HOME/skills/webflow-harness" ] && echo "CẢNH BÁO: repo nằm ở $H, không phải ~/skills/webflow-harness → @import trong CLAUDE.md sẽ không tìm thấy luật."

if [ -n "$P" ]; then
   if [ $MODE = new ]; then
      (cd "$H/templates" && find . -type f) | while read -r f; do
         [ -e "$P/$f" ] && { echo "keep   $f (có sẵn)"; continue; }
         mkdir -p "$P/$(dirname "$f")" && cp "$H/templates/$f" "$P/$f" && echo "copy   $f"
      done
      mkdir -p "$P/docs/tasks/completed" "$P/docs/archive"
   fi
   if [ ! -e "$P/.claude/settings.json" ]; then
      mkdir -p "$P/.claude" && cp "$H/templates/.claude/settings.json" "$P/.claude/settings.json" && echo "hooks  .claude/settings.json (guard + stop-clean)"
   fi
   mkdir -p "$P/.harness"
   if [ -d "$P/.harness/checks" ] && [ ! -L "$P/.harness/checks" ]; then
      echo "move   .harness/checks → .harness/checks.local (thay bằng symlink)"; mv "$P/.harness/checks" "$P/.harness/checks.local"
   fi
   ln -sfn "$H/checks" "$P/.harness/checks" && echo "checks $P/.harness/checks → $H/checks"
   if ! grep -qs '^\.harness/checks' "$P/.gitignore"; then
      printf '\n# symlink tới ~/skills/webflow-harness/checks, tạo bằng install.sh\n.harness/checks\n' >> "$P/.gitignore" && echo "ignore .harness/checks (.gitignore)"
   fi
fi
echo
doctor
