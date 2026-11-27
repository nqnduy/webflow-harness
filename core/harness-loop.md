# Harness loop: theo dõi vì sao agent sai và sửa harness

Vòng lặp: **Execute task → Collect evidence → Find root cause → Propose harness fix → Evaluate change → Accept/Reject → Execute task**

Run (bằng chứng) nằm trong từng project: `.harness/runs/run-NNN-<slug>/`, chỉ mục ở `.harness/README.md` của project. Bản sao mẫu: `templates/harness/runs/_template/`.

## Khi nào mở run
- Sau mỗi task anh báo sai (screenshot, "sai", "lệch", "không anim"…).
- Sau mỗi task agent gặp lỗi hoặc phải làm lại.
- Phát hiện lỗi của chính mình (chờ treo, giả định sai).
- Task đúng ngay lần đầu thì không cần run.

## Cấu trúc
```
runs/run-NNN-<slug>/
├── task.md            yêu cầu của anh (nguyên văn) + phạm vi
├── execution.log      đã làm gì: tool call, thay đổi, ngắn gọn
├── validation.json    kết quả đo: kỳ vọng vs thực tế, pass/fail, "harness" = commit harness lúc đo
└── retrospective.md   6 câu hỏi + bảng tóm tắt + Accept/Reject
```

## 6 câu hỏi (retrospective)
1. Cái gì sai? 2. Nguyên nhân gốc? 3. Lỗi ở code hay ở harness? 4. Có dễ lặp lại không? 5. Sửa harness nhỏ nhất là gì? 6. Kiểm thế nào để biết không tái phát?

## Bằng chứng
Đo, không nhìn bằng mắt: Figma `exec-js`, computed style và rect, các script `checks/*`. Ghi kết quả vào `validation.json`.

## Sửa harness đặt ở đâu (2 lớp)

| Loại sửa | Dùng chung (mọi site) — `~/skills/webflow-harness/` | Chỉ site này — project |
|---|---|---|
| Luật Webflow | `core/webflow-rules.md` | `.claude/rules/<project>-rules.md` |
| Bước thiếu/sai trong quy trình | `skills/*/SKILL.md`, `core/*.md` | — |
| Bài học chưa thành luật | `core/lessons.md` | `docs/memory/lessons.md` |
| Kiểm tự động | `checks/*` + dòng trong `core/quality-gates.md` | `.harness/config.json` (tham số) |
| Luật bắt buộc dễ quên (cần chặn, không chỉ nhắc) | `hooks/*` (cơ chế) | `.harness/config.json` (dữ liệu: trang/class được bảo vệ) |
| Thứ dùng lại được giữa các trang (component, mẫu section, CMS, JS, animation) | template `templates/docs/inventory.md` | `docs/inventory.md` (kho) |
| Chỉ sửa code | — | ghi vào run |

Dữ liệu riêng của một site (ID trang, tên class, trang không được sửa) **không bao giờ** nằm ở lớp chung: lớp chung chỉ có cơ chế đọc cấu hình project.

Sửa lớp chung → thêm một dòng vào `CHANGELOG.md` (ngày, gì đổi, run gốc). Lỗi phát hiện được bằng script thì viết script thay vì thêm câu luật.

## Accept / Reject
- Fix mới bắt đầu là `Proposed`.
- Task sau chạm cùng khu vực: chạy lại bước `Verify` của run.
  - không tái phát → `Accepted`;
  - tái phát hoặc gây lỗi mới → `Rejected`, ghi lý do và gỡ fix.
- Anh bác fix → `Rejected`, gỡ phần sửa ở luật/skill.

## Rà memory (sau mỗi đợt lớn: audit, release, chuyển máy)
1. `docs/tasks/active.md`: chỉ còn việc mở; việc xong chuyển `completed/`.
2. `docs/memory/known-issues.md`: mục đã sửa → xoá (ghi ở completed); mục còn → kiểm lại còn đúng không.
3. Bài học (`core/lessons.md`, `docs/memory/lessons.md`): gộp bài trùng; bài đã thành luật/check → rút gọn còn 1 dòng trỏ `§`/gate.
4. Luật project: ID, URL, subdomain còn đúng (vd đổi subdomain → sửa P0 + `.harness/config.json`).
5. `.harness/README.md`: run `Proposed` có task mới chạm khu vực → chạy `Verify`, chuyển `Accepted`/`Rejected`.
