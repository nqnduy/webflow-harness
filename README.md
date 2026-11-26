# webflow-harness

Harness dùng chung cho các site Webflow dựng từ Figma (Webflow MCP + Designer + JS GSAP/Barba trong `src/`). Mỗi project chỉ giữ phần riêng của nó; phần dùng lại được nằm ở đây và Claude Code tự nạp.

## Hai lớp

| Lớp | Ở đâu | Chứa |
|---|---|---|
| Chung | `~/skills/webflow-harness` (repo này) | luật lõi, quality gates, bài học chung, vòng lặp harness, 3 skill + script, check tự động, workflow JS, template project |
| Riêng | trong từng project | `CLAUDE.md`, `.claude/rules/<project>-rules.md` (ID, Figma, biến, thang chữ, component, mẫu Tablet, di sản), `docs/` (architecture, product, tasks, decisions, lessons riêng), `.harness/runs/` + `config.json` |

```
webflow-harness/
├── README.md              hướng dẫn (file này)
├── CHANGELOG.md           lịch sử cải tiến lớp chung
├── install.sh             symlink skill + nối check vào project + khởi tạo project mới
├── core/
│   ├── webflow-rules.md   luật lõi §1–§12 (nạp qua @import trong CLAUDE.md của project)
│   ├── quality-gates.md   12 gate bắt buộc trước khi báo xong (nạp qua @import)
│   ├── lessons.md         bài học dùng chung
│   ├── harness-loop.md    vòng lặp + chỗ đặt fix cho 2 lớp
│   ├── page-section-skeleton.md, animation-mastertimeline.md   khung JS section + animation
│   └── webflow-mcp-speed-tips.md
├── skills/                webflow-section-build (+ scripts Figma/ảnh/đo canvas), review-layout, fix-bug
├── checks/                text-component, orphan-lines, stack-gaps, section-audit, trigger-selectors, stuck-elements (+ README)
└── templates/             CLAUDE.md, .claude/rules/project-rules.md, docs/, .harness/
```

## Cài đặt

```bash
~/skills/webflow-harness/install.sh <project-dir>         # project đã có
~/skills/webflow-harness/install.sh --new <project-dir>   # project mới: chép template (không ghi đè)
```
- Skill: symlink vào `~/.claude/skills/` (Claude Code tự đọc, như các repo skill khác ở `~/skills`).
- Luật: `CLAUDE.md` của project nạp `@~/skills/webflow-harness/core/webflow-rules.md` và `quality-gates.md`.
- Check: `<project>/.harness/checks` là symlink tới `checks/`. Dev server cần cho phép đọc ngoài root:
  ```js
  // vite.config.js
  server: { fs: { allow: ['.', `${process.env.HOME}/skills/webflow-harness/checks`] } }
  ```
- Máy khác / người khác: clone repo về đúng `~/skills/webflow-harness` rồi chạy `install.sh`.

## Tự cải tiến
Theo `core/harness-loop.md`: lỗi dùng chung → sửa ở đây + một dòng `CHANGELOG.md`; lỗi riêng site → sửa ở project. Lỗi bắt được bằng script → thêm vào `checks/` + gate.
