---
name: webflow-page-intake
description: Nhận một trang Webflow mới (hoặc làm lại cả trang) từ Figma, mọi project dùng webflow-harness. Quét toàn bộ trang Desktop + Mobile, đối chiếu kho tái sử dụng của site, đưa anh bảng quyết định cần duyệt (component, layout, assets, CMS, form, phần tử global, micro interaction, micro animation), lập plan theo section, rồi sau khi xong trang thì cập nhật kho để trang sau dùng lại. Dùng khi anh giao một trang / link Figma trang mới, trước khi dựng section (webflow-section-build).
---

# Nhận trang mới: quét → quyết định → plan → dựng → cập nhật kho

Mục tiêu không chỉ xong UI: **dùng lại** cái đã có, **mở rộng** chứ không nhân bản, và để lại thứ **trang sau dùng lại được**. Thứ tự làm việc vẫn như cũ (Desktop → Tablet → Mobile, từng section qua `webflow-section-build`, gate trước khi báo xong); skill này thêm bước quét + duyệt ở đầu và bước cập nhật kho ở cuối.

Luật: lõi `~/skills/webflow-harness/core/webflow-rules.md`, luật project `.claude/rules/<project>-rules.md`. Kho: `docs/inventory.md` của project (chưa có → chép `~/skills/webflow-harness/templates/docs/inventory.md` và điền từ trang đã làm).

## 1. Quét trang Figma (Desktop + Mobile)

```bash
S=~/skills/webflow-harness/skills/webflow-section-build/scripts
$S/figma-page.sh <frameDesktop>   # → /tmp/wf-fig/page-<id>.txt
$S/figma-page.sh <frameMobile>
```
Mỗi section: tiêu đề, chiều cao, component Figma × số lần, ảnh/vector, khối lặp (ứng viên list/CMS), phần tử form, prototype interaction. Frame id ở luật project P0; chưa có → tìm frame 1920 / 393 cùng tên trang và ghi vào P0. Xem PNG từng section khi cần (`figma-section.sh`) — không đọc chi tiết từng lớp ở bước này.

Ghép section Desktop ↔ Mobile theo thứ tự + tiêu đề; section chỉ có ở một bản → ghi rõ.

## 2. Đối chiếu kho tái sử dụng

Đọc `docs/inventory.md`, rồi kiểm số thật trên site:
- Component Webflow: `data_component_tool > get_all_components` (`includeInstanceCount`).
- CMS: `data_cms_tool` liệt kê collection + field.
- Class dùng chung không tiền tố trang (`query_styles`), theme mode, biến.
- JS: `src/components/*`, `src/animation.js` (helper tween), `src/utils/helpers.js`.
- Section cùng dạng ở trang cũ (bảng "Mẫu section" của kho; trang mẫu Tablet ở luật project).

Kho phải khớp **số đo**, không theo trí nhớ: lệch thì sửa kho trước. Trang nào dùng component/mẫu nào → quét class trên trang live (trình duyệt, trang bất kỳ của site):
```js
const pages = { /* .harness/config.json → pages */ }, pats = ['testimonial', 'steps-card', 'accordion-item' /* root class cần tìm */];
const out = {}; for (const [k, p] of Object.entries(pages)) { const d = new DOMParser().parseFromString(await (await fetch(p)).text(), 'text/html');
  const cls = new Set([...d.querySelectorAll('[class]')].flatMap((e) => [...e.classList])); out[k] = pats.filter((pt) => [...cls].some((c) => c.includes(pt))); } out
```

## 3. Quyết định theo 8 mặt

Mỗi section một dòng; mỗi ô ghi **R** (dùng lại, ghi từ đâu) / **E** (mở rộng cái có sẵn: variant, prop, combo — ghi ảnh hưởng tới trang cũ) / **N** (mới) / **–**:

| Mặt | Câu hỏi | Nguồn |
|---|---|---|
| Component | Component Figma → component Webflow nào? Cần variant/prop mới? Khối lặp trong section → copy phần tử, không tạo component (rules §6) | kho, `get_all_components`, luật P4 |
| Layout | Giống mẫu section nào? cột lưới, trang mẫu Tablet, copy section (rules §12) hay dựng mới | kho "Mẫu section", rules §1 §8 §10 |
| Assets | Ảnh/icon/SVG cần xuất bao nhiêu; cái nào đã upload/nhúng (logo, clipPath); clipPath mới? | `images/vectors` của bước 1, kho "Asset" |
| CMS | Nội dung nào CMS, nội dung nào tĩnh (rules §14: template, dùng lại nhiều trang, cập nhật thường xuyên, lọc/sắp xếp); collection có sẵn hay mới | `repeats` bước 1, kho "CMS" |
| Form | Form nào, field, gửi về đâu, trạng thái success/error, validate | `form` bước 1, kho "Form" |
| Global | Header/Footer/CTA/Testimonial, `section-edge`, theme mode, biến mới, khối dùng xuyên trang | kho "Phần tử global" |
| Micro interaction | hover, click, accordion, tab, slider, marquee, sticky; Figma prototype; helper có sẵn | `interactions` bước 1, kho |
| Micro animation | reveal theo loại phần tử (split text, fade, line, count, scribble, inset), thứ tự DOM, shape bám card (gate 10); tween mới? | kho "Micro animation", `src/animation.js` |

## 4. Gửi anh duyệt (chưa dựng gì trước bước này)

Gửi **một** bản gồm:
1. Bảng section × 8 mặt (bước 3), gọn.
2. **Danh sách quyết định cần duyệt**, đánh số, chỉ gồm: mọi ô **E** và **N**, mọi đề xuất CMS (rules §14), form, thay đổi phần tử global, thay đổi component/class dùng chung có ảnh hưởng tới trang cũ, trang/class được bảo vệ (luật project). Mỗi mục: đề xuất · lý do · ảnh hưởng · phương án khác.
3. Những gì dùng lại nguyên (**R**) chỉ liệt kê, không cần duyệt.

Anh trả lời theo số ("duyệt 1–4, từ chối 5, 6 làm tĩnh"). Ghi quyết định vào `docs/decisions/` (quyết định lâu dài) hoặc plan trang.

## 5. Lập plan trang

Ghi vào `docs/tasks/active.md` (một mục cho trang):
- Thứ tự: phần dùng chung trước (component/variant mới, collection được duyệt, clipPath/asset, theme/biến) → section theo thứ tự trang → JS module trang (theo `core/page-section-skeleton.md`, animation `core/animation-mastertimeline.md`) → gate cả trang.
- Mỗi section: cách làm (copy từ `<trang>` / dựng mới), component, CMS, asset, JS helper, lưu ý responsive.
- Rủi ro + câu hỏi còn mở.
- Webflow: tạo trang (slug, tiền tố class luật P2, Body gắn class `body` — rules §4), thêm vào `.harness/config.json` (`pages`) và luật P0.

## 6. Dựng

Từng section theo skill `webflow-section-build` (nó làm phần chi tiết: đọc lớp, đo, Grid child, so Figma). Phát sinh quyết định mới ngoài plan → hỏi anh như bước 4, không tự quyết. Xong trang: gate cả trang (`checks/run-gates.js` ở 1920/834/393, gate 8, gate 11), lưu mốc `.harness/baselines/`.

## 7. Cập nhật kho (vòng đời tái sử dụng)

Trước khi báo xong trang:
- `docs/inventory.md` (theo số đo: `instanceCount` + quét class live như bước 2): thêm/cập nhật component, mẫu section (trang mẫu + class), collection, form, global, JS, micro interaction/animation, asset mới; cột "Dùng ở" thêm trang này; đổi trạng thái (`review` → `stable` khi đã dùng ổn ở ≥ 2 trang).
- Luật project P4 (component) / P0 (trang, Figma) cập nhật theo.
- Mẫu xuất hiện lần thứ 2 mà vẫn dựng riêng → đề xuất gom (class chung / component / helper JS) cho lần sau.
- Bài học dùng chung → lõi harness (`core/lessons.md`, luật, check) + `CHANGELOG.md`; bài học riêng site → `docs/memory/lessons.md`.
- Dọn file tạm (rules §13).
