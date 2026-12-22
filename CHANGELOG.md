# Changelog

Mỗi lần sửa lớp chung: ngày, gì đổi, vì sao (run/feedback gốc). Mới nhất ở trên.

## 2026-12-22 — Link giữa câu trong component `Text`
- `core/webflow-rules.md` §5: chèn link vào prop `Content` bằng `parent_element_id.prop`; giới hạn với prop lồng (FAQ Item). (ACT, trang Pennsylvania.)

## 2026-11-27 — Audit Tuition: căn trong thẻ, form, tương phản
- rules §8: khối con FIXED chiều cao trong thẻ lặp giữ height; hàng FIXED N cột + SPACE_BETWEEN = track calc + space-between; đo cùng phần tử con ở mọi thẻ anh em. (ACT run-011: giá 3 thẻ lệch, bước Enroll lệch 19/38px.)
- rules §11: whtml đặt class `<form>` lên Form Block → gắn lại class cho FormForm, Form Block margin 0. (ACT: mô tả dính ô chọn bang.)
- rules §7: khối chép sang nền khác kiểm tương phản; bộ màu tương ứng hoặc `filter: invert` khi anh đồng ý. (ACT: logo đen trên hero ảnh tối.)
- lessons §2: hai bài học trên.

## 2026-11-27 — Nhận trang Tuition: bài học MCP/Figma
- `core/webflow-rules.md` §4: Body không gắn class qua MCP được (`set_style` lỗi, `duplicateOf` ra Body trống) → gắn trong Designer.
- `skills/webflow-section-build` §4 + lessons §1: xuất SVG một node mỗi lần `exec-js` (nhiều node treo >120s, giữ khoá ghi file).
- lessons §3: `data_whtml_builder` bỏ chữ heading có `<br>` → `set_text` với `\n` sau + `white-space: pre-line` trên div bọc (`\n` không thành `<br>`).
- lessons §6: `data_whtml_builder` với combo chưa tồn tại → tạo combo trước bằng `create_style` rỗng.
- lessons §3: tiêu đề thẻ xem trang đã làm dựng thế nào (Heading thật hay `Text`) trước khi chọn.
- `core/webflow-rules.md` §5 + lessons §3: map text style Figma → class, đọc tên style trước khi gọi "lệch thang" (anh bắt em đề xuất class mới thừa).
- lessons §9: đo ở tab riêng (`tabs_create`), không điều hướng tab Designer của anh.

## 2026-11-27 — Body có class `body`
- `core/webflow-rules.md` §4: Body element luôn có class `body`; cây khung trang bắt đầu từ `Body.body`. `run-gates` thêm `bodyClass`; skill page-intake nhắc lúc tạo trang. ACT: anh thấy các trang em tạo (PMC, Certification, About) có Body không class; JS khoá cuộn khi mở menu dùng `.body` nên trên các trang đó trang sau menu vẫn cuộn.
- `run-gates`: key mốc đổi `/` thành `_` (trang trong folder, vd `/program/x` → `program_x@desktop.json`), trước đó sinh đường dẫn thư mục con không lưu được.

## 2026-11-27 — Chuyển máy không gãy, ghi phiên bản check
- `hooks/session-start.mjs` (mới, SessionStart): tự nối `.harness/checks`, tự link skill thiếu, báo `webflow-harness @ <commit>`, nhắc `npm install` / harness chưa push. Anh muốn sang máy khác chỉ tải skill + pull project là làm tiếp; trước đó quên `install.sh <project>` thì mọi check 404.
- `templates/.claude/settings.json`: thêm SessionStart; guard/stop-clean tự bỏ qua khi máy chưa có harness (thay vì lỗi mỗi lệnh).
- `checks/run-gates.js`: tham số `harness` ghi vào mốc; mốc khác commit → `regressions` ghi chú check đã đổi. Template run `validation.json` thêm `"harness"`. Thêm `valid` (false khi rAF bị chặn): lần đo mốc ACT đầu tiên `b2b@tablet` suýt lưu lỗi "tab ở nền" làm mốc. Anh hỏi `.harness/checks` bị ignore thì sao biết đã chạy gì: script ignore được, nhưng kết quả phải ghi được nó đo bằng bản nào.
- `install.sh --doctor`: kiểm harness sạch (chưa commit = máy khác thiếu), hook session-start, `node_modules`. `INSTALL.md` §4.5, §5 viết lại theo luồng máy mới.

## 2026-11-27 — Select option qua MCP
- `core/webflow-rules.md` §11: option của FormSelect chỉ truyền lúc tạo → tạo lại bằng `data_whtml_builder`, giữ chuỗi class + sửa `name`. ACT: em kết luận sai "MCP không ghi được option" và đẩy danh sách bang sang JS; anh chỉ ra select ban đầu do MCP tạo → làm lại trong Webflow.

## 2026-11-27 — Nhận trang: quét, duyệt, plan, vòng đời tái sử dụng
- `skills/webflow-page-intake` (mới): quét cả trang Figma Desktop + Mobile → đối chiếu kho → bảng section × 8 mặt (component, layout, assets, CMS, form, global, micro interaction, micro animation; R/E/N) → danh sách quyết định đánh số để anh duyệt → plan trang → dựng bằng `webflow-section-build` → cập nhật kho. Anh yêu cầu: không chỉ xong UI mà dùng lại trang cũ, scalable, tạo vòng đời tái sử dụng cho trang mới.
- `scripts/figma-page.{sh,js}` (mới): mỗi section tiêu đề, chiều cao, component Figma × n, ảnh/vector, khối lặp, form, prototype interaction; tự đi xuống lớp bọc duy nhất.
- `templates/docs/inventory.md` (mới): kho tái sử dụng (component, mẫu section, CMS, global, form, JS, micro interaction/animation, asset; trạng thái stable/review/legacy).
- Kho dựng theo số đo: lần đầu điền kho ACT từ trí nhớ sai 5 dòng (Section Testimonial ghi 5 trang, thật 2; Steps/Statistics Card/Career Benefit chỉ Home) → skill thêm đoạn quét class live + `instanceCount`.
- Gate 0 (plan trang đã duyệt); luật lõi đầu file ghi quy trình intake → section → gate → cập nhật kho; harness-loop thêm hàng "kho"; README/INSTALL/template CLAUDE.md theo.

## 2026-11-27 — CMS: đánh giá từng case, anh duyệt
- `core/webflow-rules.md` §14 (mới) gom luật CMS (trước rải ở §6, §11): dấu hiệu nên CMS (template collection, dữ liệu dùng lại nhiều trang, cập nhật thường xuyên, cần lọc/sắp xếp) / để tĩnh; bảng đề xuất gửi anh duyệt hoặc từ chối; case duyệt dựng CMS **cùng lúc** với UI; case từ chối dựng tĩnh dạng list/item. Đầu file trỏ bước đánh giá. Anh làm rõ: không phải "ít dùng", cũng không phải luôn làm sau UI.
- Skill `webflow-section-build` §2: bước đánh giá CMS + chờ duyệt.

## 2026-11-27 — Permissions + Evaluation tự động (đối chiếu 6 thành phần harness)
- `hooks/guard.mjs` (mới, PreToolUse): deny ghi `grid-column/row/area` qua MCP; ask khi ghi vào trang/class trong `.harness/config.json → protected`, `git push`, `rm -rf` ngoài `/tmp`. Cơ chế chung, dữ liệu bảo vệ ở project (ACT: Home/B2B).
- `hooks/stop-clean.mjs` (mới, Stop): gate 13 tự động, chặn dừng một lần khi còn file tạm/log debug (`stop_hook_active` tránh lặp).
- `templates/.claude/settings.json` (mới) + `install.sh` chép khi project chưa có, doctor kiểm 2 hook + `protected`; template config có `protected` rỗng.
- `checks/run-gates.js` (mới): gate 3, 4, 6, 9 một lệnh + so mốc `.harness/baselines/<key>.json` (báo `regressions`).
- `core/harness-loop.md`: hàng "luật cần chặn → hooks/ + dữ liệu ở project"; mục "Rà memory" sau mỗi đợt lớn. Luật: dữ liệu riêng site không nằm ở lớp chung.
- `core/webflow-rules.md` §12 rút còn trỏ tới skill; quy trình copy section chuyển vào `webflow-section-build`.

## 2026-11-27 — hướng dẫn cài đặt, bàn giao
- `INSTALL.md` (mới): yêu cầu máy, lấy repo, kết nối Webflow MCP (connector/MCP server), Designer bridge, Figma bridge `figma-agent`, Figma MCP chính thức, trình duyệt đo; nối project (installer, Vite `fs.allow`, loader `config.js` + `?dev`, điền luật/config); checklist chuyển máy/bàn giao; bảng sự cố (401, Designer, rAF, broker log, profile…).
- `install.sh`: thêm `--doctor` (kiểm máy + project, không sửa gì), hỗ trợ `CLAUDE_CONFIG_DIR`, cảnh báo khi repo không ở `~/skills/webflow-harness`, tự thêm `.harness/checks` vào `.gitignore`, `--new` tạo `docs/tasks/completed` + `docs/archive`, chạy doctor sau khi cài.
- `README.md`: cây thư mục cập nhật (§1–§13, 13 gate, nested-class, INSTALL.md), mục cài đặt trỏ INSTALL.md.

## 2026-11-27 — sửa Home/B2B sau audit
- `skills/webflow-section-build/scripts/figma.sh`: chạy figma-agent từ `/tmp/wf-fig` (tham số tương đối đổi sang tuyệt đối) để log `design/figma*.jsonl` không rơi vào repo. Log do **broker** ghi theo thư mục lúc broker khởi động → broker cũ phải tắt một lần mới có tác dụng.
- `core/webflow-rules.md` §13 (mới) + gate 13: dọn file tạm phục vụ implement khi xong task (anh yêu cầu sau khi repo ACT tích ~19M spec/ảnh/brief đã xong việc). Skill `webflow-section-build` thêm bước dọn.
- `core/webflow-rules.md` §5: cách dò `max-width` (thử từng 2px trong iframe, đổi px → rem theo `html` font-size); khi `max-width` không sửa được thì nối cụm bằng nbsp.
- `checks/stuck-elements.js`: `run()` thành async, tự kiểm rAF trước; tab đo ở nền → trả `error` thay vì danh sách kẹt giả (ACT: hero Certification báo kẹt 18 phần tử vì tab Designer quay lại mặt trước giữa chừng; em mất ~20 lệnh debug).
- `checks/nested-class.js`: tiền tố mặc định lấy từ class các section trên trang (bỏ class tiện ích như `display-contents`, trước báo nhầm ở Home).
- `core/lessons.md` §9: đổi tab Designer/tab đo, tái hiện lỗi "thỉnh thoảng" ≥3 lần trước khi sửa, Figma MCP hết lượt → bridge, style variant trên combo không qua MCP được.

## 2026-11-26 — audit 7 trang ACT (run-010)
- `checks/stack-gaps.js`: viết lại. `textGaps()` đo khoảng giữa glyph của các khối chữ liền nhau (bỏ SVG, dòng split, phần bị thu gọn), `compare()` báo cặp co dưới 60% Desktop và < 12px. Bản cũ đo hộp phần tử: ~250 cặp nhiễu/7 trang, che mất 11 lỗi thật.
- `checks/stuck-elements.js`: bỏ qua phần tử bên trong SVG (trạng thái UI như mũi tên slider bị mờ).
- `checks/text-component.js`: nhãn Webflow Form (`label`, `.w-form-label`) hợp lệ.
- `checks/README.md`, gate 9: tab đo phải ở mặt trước (tab nền dừng rAF → báo kẹt sai); tách cuộn và chạy check thành 2 lệnh (giới hạn 45s).
- `core/quality-gates.md` gate 5 đổi sang so khoảng chữ với Desktop. `core/lessons.md` +2 bài.
- `checks/nested-class.js` (mới, gate 3): class lồng trong chính nó. `stuck-elements.js` báo dòng split còn ẩn (trước bị lọc vì `visibility:hidden`, làm lọt lỗi `cer-who`). Luật §3 "một class = một vai trò", §8 blob xoay không vượt viewport Mobile. README: cách chụp tránh ảnh trễ khung. Lessons +3.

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
