# <Project> — agent harness

Website <Project>, dựng trên Webflow từ Figma, animation ở `src/` (Vite → Netlify). Trả lời bằng tiếng Việt.

## Luật (tự nạp)
@~/skills/webflow-harness/core/webflow-rules.md
@~/skills/webflow-harness/core/quality-gates.md

Luật riêng project: `.claude/rules/<project>-rules.md` (tự nạp, thắng lõi khi khác).

## Memory (đọc trước khi làm)
| Loại | File |
|---|---|
| Bài học dùng chung | `~/skills/webflow-harness/core/lessons.md` |
| Bài học riêng | `docs/memory/lessons.md`, `docs/memory/known-issues.md` |
| Project | `docs/architecture.md`, `docs/product.md` |
| Kho tái sử dụng | `docs/inventory.md` (đọc trước khi nhận trang mới, cập nhật sau mỗi trang) |
| Task | `docs/tasks/active.md`, `docs/tasks/completed/` |
| Quyết định | `docs/decisions/NNN-*.md` |
| Đánh giá | `.harness/runs/`, `.harness/checks/` (→ lớp chung), `.harness/config.json` |

JS: `~/skills/webflow-harness/core/page-section-skeleton.md`, `animation-mastertimeline.md`. Mẹo MCP: `webflow-mcp-speed-tips.md`.

## Skills (user-level, từ `~/skills/webflow-harness/skills`)
- `webflow-section-build`: dựng/sửa một section từ Figma.
- `review-layout`: audit layout Desktop/Tablet/Mobile + animation.
- `fix-bug`: anh gửi ảnh/báo lỗi.

## Hard rules
- Webflow: tự publish khi xong task rồi kiểm trang live. JS: anh luôn chạy dev, kiểm trên `?dev`. Không commit/push git nếu anh không bảo, không nhắc push.
- Không sửa các trang anh đánh dấu off-limits (luật project P0) nếu anh không yêu cầu từng chỗ.
- Cấm ghi `grid-column/row/area` hay thuộc tính Designer không sửa được.
- Sau mỗi bài học: tự cập nhật lớp đúng (`~/skills/webflow-harness/core/harness-loop.md` → bảng "Sửa harness đặt ở đâu"). Task xong thì đánh dấu ở `docs/tasks/`.
- Trước khi báo xong: chạy quality gates liên quan và báo số đo.

## Harness evolution
Vòng lặp và cách mở run: `~/skills/webflow-harness/core/harness-loop.md`.
