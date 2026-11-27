# webflow-harness

Harness dùng chung cho các site Webflow dựng từ Figma (Webflow MCP + Designer + JS GSAP/Barba trong `src/`). Mỗi project chỉ giữ phần riêng của nó; phần dùng lại được nằm ở đây và Claude Code tự nạp.

## Hai lớp

| Lớp | Ở đâu | Chứa |
|---|---|---|
| Chung | `~/skills/webflow-harness` (repo này) | luật lõi, quality gates, bài học chung, vòng lặp harness, 4 skill + script, check tự động, hook, workflow JS, template project |
| Riêng | trong từng project | `CLAUDE.md`, `.claude/rules/<project>-rules.md` (ID, Figma, biến, thang chữ, component, mẫu Tablet, di sản), `docs/` (architecture, product, **inventory = kho tái sử dụng**, tasks, decisions, lessons riêng), `.harness/runs/` + `config.json` |

```
webflow-harness/
├── README.md              tổng quan (file này)
├── INSTALL.md             cài đặt, kết nối Webflow/Figma/trình duyệt, nối project, bàn giao, sự cố
├── CHANGELOG.md           lịch sử cải tiến lớp chung
├── install.sh             symlink skill + nối check vào project + khởi tạo project mới + --doctor
├── core/
│   ├── webflow-rules.md   luật lõi §1–§14 (§14 CMS: đánh giá từng case, anh duyệt) (nạp qua @import trong CLAUDE.md của project)
│   ├── quality-gates.md   14 gate bắt buộc (0–13) trước khi báo xong (nạp qua @import)
│   ├── lessons.md         bài học dùng chung
│   ├── harness-loop.md    vòng lặp + chỗ đặt fix cho 2 lớp
│   ├── page-section-skeleton.md, animation-mastertimeline.md   khung JS section + animation
│   └── webflow-mcp-speed-tips.md
├── skills/                webflow-page-intake (nhận trang: quét → duyệt → plan → cập nhật kho), webflow-section-build (+ scripts Figma trang/section/ảnh/đo canvas), review-layout, fix-bug
├── hooks/                 guard.mjs (PreToolUse: chặn grid placement, hỏi trước khi ghi trang/class bảo vệ, git push, rm -rf), stop-clean.mjs (Stop: gate 13), session-start.mjs (SessionStart: tự nối `.harness/checks` + skill, báo commit harness)
├── checks/                run-gates (chạy gộp + so mốc), text-component, nested-class, orphan-lines, stack-gaps, section-audit, trigger-selectors, stuck-elements (+ README)
└── templates/             CLAUDE.md, .claude/rules/project-rules.md, docs/, .harness/
```

## Cài đặt

Đầy đủ (máy mới, kết nối Webflow MCP + Designer bridge + Figma bridge, nối JS `?dev`, bàn giao, sự cố): **[INSTALL.md](INSTALL.md)**. Tóm tắt:

```bash
git clone https://github.com/nqnduy/webflow-harness.git ~/skills/webflow-harness   # bắt buộc đúng đường dẫn này
~/skills/webflow-harness/install.sh                       # symlink skill
~/skills/webflow-harness/install.sh <project-dir>         # nối project có sẵn
~/skills/webflow-harness/install.sh --new <project-dir>   # project mới: chép template (không ghi đè)
~/skills/webflow-harness/install.sh --doctor <project-dir> # kiểm máy + project, không sửa gì
```

## Tự cải tiến
Theo `core/harness-loop.md`: lỗi dùng chung → sửa ở đây + một dòng `CHANGELOG.md`; lỗi riêng site → sửa ở project. Lỗi bắt được bằng script → thêm vào `checks/` + gate.
