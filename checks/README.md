# Checks (kiểm tự động)

Chạy từ root project. Trong project, `.harness/checks` là symlink tới thư mục này (để dev server `localhost:3000` phục vụ được). Cấu hình theo project: `.harness/config.json`. Gate tương ứng: `core/quality-gates.md`.

| Script | Kiểm gì | Chạy | Gate |
|---|---|---|---|
| `text-component.js` | Chữ không đến từ instance `Text` (div.txt gõ tay, chữ có class riêng). Button/Link, form chrome bỏ qua | Trang live: `audit(new DOMParser().parseFromString(await (await fetch('/<slug>')).text(),'text/html'), { allow: cfg.textComponentAllow })` → `[]` | 3 |
| `nested-class.js` | Class bị lồng trong chính nó (một class dùng cho nhiều vai trò) | Trang live: `audit(DOMParser…)` → `[]` | 3 |
| `orphan-lines.js` | Chữ mồ côi ở dòng cuối; in mọi dòng để đọc chỗ ngắt có đúng nghĩa không | `run(document)` ở 1920/834/393 | 4 |
| `stack-gaps.js` | Khoảng giữa glyph của các khối chữ liền nhau; so Tablet/Mobile với Desktop | iframe 1920 + 834/393: `compare(textGaps(d1920), textGaps(d834))` → Tablet `[]` | 5 |
| `section-audit.js` | Tràn ngang, khối lấn sang section sau | iframe 1920/834/393: `audit(iframe.contentDocument)` | 6 |
| `trigger-selectors.mjs` | Mọi trigger `scopedElement(this.el, '.x')` trong `src/pages/*.js` có trên trang live | `node ~/skills/webflow-harness/checks/trigger-selectors.mjs` → mọi trang `ok` | 8 |
| `run-gates.js` | Chạy gộp text-component, nested-class, orphan-lines, section-audit, stuck-elements cho trang đang mở + so mốc `.harness/baselines/<key>.json` | `<slug>?dev` đã cuộn: `await runGates({allow})` → `regressions: []` | 3, 4, 6, 9 |
| `stuck-elements.js` | Sau khi cuộn: phần tử còn ẩn/lệch vì tween chưa xong, kể cả dòng split-text còn ẩn | `<slug>?dev`: cuộn hết, chờ, `const {run}=await import('http://localhost:3000/.harness/checks/stuck-elements.js?'+Date.now()); await run()` → `stuck: []` | 9 |

`.harness/config.json`:
```json
{
  "site": "https://<site>.webflow.io",
  "pages": { "<file trong src/pages>": "/<slug>" },
  "newPages": ["<file>"],
  "textComponentAllow": ".<wrap-đoạn-đậm-giữa-câu>"
}
```

Mẹo đo trên trình duyệt của app: **tab đo phải ở mặt trước** (`tabs_select`) — tab nền bị dừng `requestAnimationFrame`, GSAP không chạy nên mọi animation "kẹt" ở trạng thái đầu (báo sai cả trang). Kiểm: `await Promise.race([new Promise(r=>requestAnimationFrame(()=>r('ok'))), new Promise(r=>setTimeout(()=>r('blocked'),2000))])`. Một lệnh `javascript_tool` tối đa 45s: tách bước cuộn trang và bước chạy check thành 2 lệnh. ảnh chụp với Lenis hay trễ (chờ thêm rồi chụp lại); `window.lenis` có thể không có, dùng `scrollTo` theo bước 200–300px với chờ 80–120ms; iframe cùng origin ẩn (`opacity:0`) để đo nhiều breakpoint mà không đổi viewport.

Ảnh chụp bị trễ khung (ra vị trí cuộn trước): chụp một ảnh bỏ đi ở scale 0.1, `hover` một điểm, rồi mới chụp ảnh thật; gắn tạm một nhãn cố định hiện `scrollY` lên trang để nhận ra ảnh cũ.
