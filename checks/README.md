# Checks (kiểm tự động)

Chạy từ root project. Trong project, `.harness/checks` là symlink tới thư mục này (để dev server `localhost:3000` phục vụ được). Cấu hình theo project: `.harness/config.json`. Gate tương ứng: `core/quality-gates.md`.

| Script | Kiểm gì | Chạy | Gate |
|---|---|---|---|
| `text-component.js` | Chữ không đến từ instance `Text` (div.txt gõ tay, chữ có class riêng). Button/Link, form chrome bỏ qua | Trang live: `audit(new DOMParser().parseFromString(await (await fetch('/<slug>')).text(),'text/html'), { allow: cfg.textComponentAllow })` → `[]` | 3 |
| `orphan-lines.js` | Chữ mồ côi ở dòng cuối; in mọi dòng để đọc chỗ ngắt có đúng nghĩa không | `run(document)` ở 1920/834/393 | 4 |
| `stack-gaps.js` | Khối xếp dọc dính/chồng nhau (gap < 8px) trong từng container | iframe 834/393: `audit(iframe.contentDocument)`, so với Desktop | 5 |
| `section-audit.js` | Tràn ngang, khối lấn sang section sau | iframe 1920/834/393: `audit(iframe.contentDocument)` | 6 |
| `trigger-selectors.mjs` | Mọi trigger `scopedElement(this.el, '.x')` trong `src/pages/*.js` có trên trang live | `node ~/skills/webflow-harness/checks/trigger-selectors.mjs` → mọi trang `ok` | 8 |
| `stuck-elements.js` | Sau khi cuộn: phần tử còn ẩn/lệch vì tween chưa xong | `<slug>?dev`: cuộn hết, chờ, `const {run}=await import('http://localhost:3000/.harness/checks/stuck-elements.js?'+Date.now()); run()` → `stuck: []` | 9 |

`.harness/config.json`:
```json
{
  "site": "https://<site>.webflow.io",
  "pages": { "<file trong src/pages>": "/<slug>" },
  "newPages": ["<file>"],
  "textComponentAllow": ".<wrap-đoạn-đậm-giữa-câu>"
}
```

Mẹo đo trên trình duyệt của app: ảnh chụp với Lenis hay trễ (chờ thêm rồi chụp lại); `window.lenis` có thể không có, dùng `scrollTo` theo bước 200–300px với chờ 80–120ms; iframe cùng origin ẩn (`opacity:0`) để đo nhiều breakpoint mà không đổi viewport.
