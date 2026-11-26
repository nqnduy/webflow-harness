# Changelog

Mỗi lần sửa lớp chung: ngày, gì đổi, vì sao (run/feedback gốc). Mới nhất ở trên.

## 2026-11-26 — tách khỏi ACT (v1)
- Tách harness của project ACT thành 2 lớp: lớp chung này (`~/skills/webflow-harness`) + lớp riêng trong từng project.
- `core/webflow-rules.md`: luật lõi §1–§12 lấy từ `act/.claude/rules/webflow-rules.md` (giữ số mục); dữ liệu riêng ACT chuyển sang `act/.claude/rules/act-rules.md` (P0–P7). Bổ sung vào lõi các luật trước đây chỉ nằm trong lessons/skill: ngắt dòng cho cả `.txt` + `text-wrap: pretty`, chữ không có div bọc, absolute trong dải cuộn Tablet, Designer phải mở đúng trang trước khi ghi class, CMS tiếng Anh + cách tạo Collection List qua MCP, giữ Desktop cho gap giữa khối chữ và padding collage ở Tablet, trang mẫu Tablet do anh làm.
- `core/quality-gates.md` (mới): 12 gate có lệnh chạy, gom từ skill + lessons.
- `core/lessons.md`: bài học dùng chung tách từ `act/docs/memory/lessons.md`; ACT giữ bài riêng.
- `core/harness-loop.md` (mới): vòng lặp + bảng "sửa harness đặt ở đâu" cho 2 lớp.
- `skills/` webflow-section-build, review-layout, fix-bug: đường dẫn trỏ về lớp chung, dữ liệu site trỏ về luật project; fix-bug thêm bước chạy quality gates; thư mục tạm `/tmp/wf-fig`, `/tmp/wf-img`.
- `checks/`: `trigger-selectors.mjs` đọc `.harness/config.json` của project (trước cứng ACT); `text-component.js` nhận `allow` theo project.
- `core/`: animation-mastertimeline, page-section-skeleton, webflow-mcp-speed-tips chuyển từ `act/.claude/workflows/`.
- `templates/` (mới): CLAUDE.md, luật project, docs, `.harness` (config, README, run template). `install.sh` (mới).

## Trước đó (lịch sử ở ACT)
- ACT run-001 … run-009: xem `act/.harness/README.md` (ellipse branding, tablet dot, image anim, tick SVG, wait sai file, FAQ không đóng, tablet chưa kiểm, autoTweens, Text component).
