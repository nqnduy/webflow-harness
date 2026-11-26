# <Project>: luật riêng của project

Đổi tên file thành `<project>-rules.md`. Lớp riêng, đọc cùng lõi `~/skills/webflow-harness/core/webflow-rules.md`; thắng lõi khi khác. Mẫu đã điền đầy đủ: ACT `.claude/rules/act-rules.md`.

## P0. Định danh
| | |
|---|---|
| Site | `<slug>` `<siteId>` |
| Trang | `<Tên>` `<pageId>` · … (ghi tiền tố class của trang mới) |
| Figma | file `<fileKey>` · `<Trang>` `<desktop node>` / mobile `<mobile node>` |
| Live / dev | `https://<slug>.webflow.io/<slug>` · JS dev `<slug>?dev` |
| Designer | `https://<slug>.design.webflow.com/?pageId=<id>`; MCP Bridge `&app=<id>` |
| `.svg-embed` | HtmlEmbed chứa clipPath (component + element id) |
| CMS | collection + field chính |

- Trang off-limits (không tự sửa): …
- Publish / git: …

## P1. Biến và màu
Danh sách biến `Global` / `Color` / `Theme` (mode), bảng màu Figma → Webflow, hex cố định được phép.

## P2. Tên, khung, section-edge
Tiền tố trang; combo màu `section-edge`.

## P3. Chữ
Font Figma ↔ biến; thang `fs-*` / `heading` / `label` (Desktop / Tablet / Mobile); line-height Mobile; ngoại lệ chữ đậm giữa câu đã duyệt.

## P4. Component và ánh xạ Figma
Component có sẵn; ánh xạ component Figma → Webflow; component dùng chung với trang cũ và combo được phép sửa.

## P5. Hình đặc trưng, ảnh, responsive
Hình riêng của brand; clipPath có sẵn; **trang mẫu Tablet** (anh làm) và bố cục chuẩn của các dạng section; quyết định UI riêng (FAQ, marquee…).

## P6. Di sản (không làm theo, không tự dọn)

## P7. Còn chờ anh chốt
