---
name: webflow-section-build
description: Dựng hoặc sửa một section trang Webflow từ Figma (mọi project dùng webflow-harness), gồm đọc Figma, dựng class/phần tử qua Webflow MCP, xuất + upload ảnh, đặt Grid child trong Designer và so với Figma. Dùng mỗi khi anh đưa link/node Figma của một section, nhờ dựng trang mới, hoặc báo một section lệch design.
---

# Dựng section Webflow từ Figma

Luật: lõi `~/skills/webflow-harness/core/webflow-rules.md` + luật project `.claude/rules/<project>-rules.md` (ID, Figma, biến, thang chữ, component, mẫu Tablet). Kiểm trước khi báo xong: `~/skills/webflow-harness/core/quality-gates.md`. Bài học: `~/skills/webflow-harness/core/lessons.md` + `docs/memory/lessons.md` của project. Skill này là quy trình + script. Script ở `~/skills/webflow-harness/skills/webflow-section-build/scripts/`.

**Nhận cả trang mới:** chạy skill `webflow-page-intake` trước (quét trang, anh duyệt quyết định, plan); skill này dựng từng section theo plan đó.

Được tự cải tiến skill, lõi và luật project khi rút ra bài học mới; sửa thẳng, giữ gọn, ghi một dòng `CHANGELOG.md` khi sửa lớp chung.

## 1. Đọc Figma (không bỏ bước nào)

```bash
~/skills/webflow-harness/skills/webflow-section-build/scripts/figma-section.sh <sectionNodeId>
```
In ra và lưu `/tmp/wf-fig/sec-<id>.txt` + `.png`:
- khối cấp 1 kèm cột Figma → `grid-column` CSS;
- cây lớp với auto-layout, padding, gap, sizing (FILL/HUG/FIXED), màu + tên biến, chữ (font/cỡ/lh/ls), instance + props;
- cờ `⚑`: `ROT` (kèm sẵn width %, aspect, left/top %, `rotate()` theo khung cha), `MASK`, `HIDDEN`, `OVERFLOW`, `op`, `blend`;
- lớp sát **ranh giới section trước/sau** (dải chéo, nền chuyển tiếp).

Xem PNG section (`Read`) trước khi dựng. **Luôn đọc cả frame mobile** (id ở luật project P0; trang chưa có id → tìm frame rộng 393 chứa cùng tiêu đề: `figma.sh exec-js` với `findAll(n => n.type==='TEXT' && n.characters.trim()==='<tiêu đề>')` rồi đi lên cha). Section mobile kế tiếp = anh em kế tiếp trong frame mobile.

Mọi lớp `⚑` và mọi lớp ở ranh giới phải có chỗ trong Webflow hoặc được ghi lý do bỏ.

Trước khi tái dùng một section copy có sẵn trên trang: liệt kê section của frame trang Figma (tên + tiêu đề lớn) để biết bản copy đó thuộc section nào; không chiếm bản copy dành cho section khác.
```js
// figma.sh exec-js: liệt kê section anh em của một node
const n = await figma.getNodeByIdAsync('<sectionId>'); return n.parent.children.map(c => `${c.id} "${c.name}" h${Math.round(c.height)} :: ${(c.findOne(x => x.type==='TEXT' && x.fontSize>=40)||{}).characters||''}`);
```
Mask (`MASK`): chuẩn hoá path về 0–1 (chia cho w/h) rồi so số với clipPath trong `.svg-embed` (đọc trong iframe Designer: `[...d.querySelectorAll('clipPath')]`). Section con của frame trang mà không biết id: `figma.sh exec-js` một đoạn liệt kê `children` của frame trang.

## 2. Lên bảng dựng (trong đầu, không cần file)

Mỗi khối: class `<trang>-<s>-<phần tử>` | cha | `grid-column`/hàng Desktop + Mobile (`2 / -2` hoặc theo cột; tràn x = 0 rộng 1920 → `1 / -1`; nền phủ cả section gồm vùng padding → con của `section`, ngoài container: rules §4) | width theo FILL/HUG/FIXED (rules §8) | chữ: Variant + Class (rules §5, combo `-mb`) | màu → biến (rules §2) | component dùng chung có sẵn nào dùng được (rules §6). Khối lặp riêng của section → copy phần tử, không tạo component mới.

Dải chéo ở đáy section trước → `section-edge` ở đầu section này + chuyển padding (rules §4).

**CMS (rules §14):** đã quyết ở plan trang (`webflow-page-intake`) thì làm theo; sửa section lẻ thì mỗi khối nội dung đánh giá CMS hay tĩnh (template collection, dùng lại nhiều trang, cập nhật thường xuyên, cần lọc/sắp xếp). Có khối nên CMS → gửi anh bảng đề xuất, **chờ duyệt/từ chối** rồi mới dựng khối đó; khối khác dựng tiếp.

## 3. Dựng bằng Webflow MCP

- Gom action: một call `data_style_tool` tạo/sửa mọi class (biến bằng `variable_as_value`), một call `data_element_builder` dựng cả cây (`children[]`), rồi một call set props component (`data_component_props_tool`).
- Class mới chưa có: `create_style` trước, rồi `set_style`.
- `data_element_builder` không chèn được `before/after` một **instance component** (báo "Cannot insert … into a component instance"): `append` vào cha rồi xoá instance cũ.
- Instance `Text` mới: `data_component_builder` (`insert_in_element`, name `Text`) rồi `set_component_instance_prop_values` (Variant = id variant dạng chuỗi, Content, Class). Chuỗi combo (`heading h2 h1-mb`) phải tồn tại trước khi gắn.
- **Chữ luôn là instance `Text`** (rules §5), kể cả khi dựng nhanh bằng `data_whtml_builder`: whtml chỉ dựng div bọc, chữ thêm sau bằng instance. Xuống dòng cứng = `\n` trong Content. Chữ có `<strong>` giữa câu → hỏi anh (Content là chuỗi thường).
- `data_whtml_builder` **bỏ class không có CSS** (div bọc rỗng như `-wrap`, `-name`): sau khi dựng, `create_style` rỗng rồi `set_style` cho các div đó; đọc lại cây để kiểm.
- Class tạo **hoặc sửa** bằng MCP khi Designer đang ở **trang khác** không cập nhật trên canvas (canvas giữ giá trị cũ, anh nhìn thấy layout sai; sửa tiếp trên canvas cũ có thể ghi đè ngược). Trước khi ghi class: `designer_tool switch_page` sang đúng trang; ghi xong mà canvas vẫn cũ thì reload Designer, rồi đo lại trong `#site-iframe-next` cho khớp trang live.
- `query_elements` với `element_filter` có thể lỗi "Element does not have a configurable visibility setting": dùng `element_id` + `children_depth` từ id đã biết.
- `<button>`/`<a>` trong whtml thành phần tử Button/Link có `w-button`; reset của site (`button, .w-button {padding:0}`) đè padding của class → nút/tab tự dựng dùng `div` + `role`/`tabindex`, JS bắt click/Enter.
- Không ghi `grid-column/row/area` lên class. `clip-path` chỉ `url(#id)`.
- Lưới con tạo qua MCP (`display: grid` + `grid-template-columns`) thiếu `grid-template-rows`: Designer thêm hàng trống, làm khối cao hơn nội dung. Luôn ghi `grid-template-rows: auto` (hoặc đúng số hàng).
- Grid child Manual trong Designer: ô Row end là số hàng cuối (gồm cả hàng đó), không phải đường lưới: hàng k → nhập k / k. Nhập đúng giá trị đang hiện không tạo thay đổi; kiểm bằng `grid-row` computed sau khi Tab.
- Copy từ trang mẫu: theo rules §12.

## 4. Ảnh

```bash
~/skills/webflow-harness/skills/webflow-section-build/scripts/export-image.sh <imageNodeId> <tên-file> [webp|avif]
```
→ `/tmp/wf-img/<tên>.webp` ×2, in md5 + kích thước. Rồi:
1. `data_assets_tool > create_asset` (fileName, md5) → lưu nguyên kết quả action vào `/tmp/wf-img/<tên>.json`.
2. `~/skills/webflow-harness/skills/webflow-section-build/scripts/upload-asset.py /tmp/wf-img/<tên>.webp /tmp/wf-img/<tên>.json` → phải in `201`.
3. Tạo `Image` (`img-df` + combo, `set_image_asset` với `alt_text`) trong `-img`.

SVG (icon, vạch, hoạ tiết): **mỗi lần `figma.sh exec-js` chỉ xuất một node** bằng `exportAsync({format:'SVG_STRING'})` (~20ms). Nhiều node trong một script từng treo quá 120s và giữ khoá ghi của file (phải `figma-agent job <id> --force-release`).

Node ảnh = lớp `fill IMAGE` (thường `RECTANGLE "image"`), không xuất cả group có mask (mask làm bằng clipPath).

## 5. Grid child trong Designer (trình duyệt của app)

Điều kiện: anh đăng nhập Designer (URL ở luật project P0); MCP Bridge App mở thì dùng `designer_tool > select_element` để chọn phần tử.
1. Chọn breakpoint trên thanh trên canvas, rồi **đọc `#site-iframe-next` contentWindow.innerWidth (992 desktop / 640 mobile) trước khi gõ** (bấm nút breakpoint đôi khi không đổi; gõ nhầm breakpoint là ghi đè vị trí Desktop) (`find "Desktop: Base breakpoint"` / Mobile).
2. Chọn phần tử (`designer_tool select_element`, hoặc breadcrumb/Navigator). **Ngay trước khi gõ, kiểm lại phần tử đang chọn** (`get_selected_element` hoặc tên class ở Style panel): anh có thể đang click trên Designer.
3. Style panel phải đang cuộn ở trên cùng (nếu `find "Manual"` trả ref ngoài viewport: cuộn panel lên `scroll up` tại x≈690). Grid Child > Position **Manual** (bấm Manual tự điền số rác, mỗi lần một kiểu: luôn gõ đủ 4 ô) → 4 ô Column start/end, Row start/end: `find` ô → `triple_click` → `cmd+a` → gõ → `Tab`.
4. Ô "end" số dương = rãnh cuối **tính cả** (CSS end − 1); số âm giữ như CSS. CSS `2 / 7` → start 2, end 6; `2 / -2` → 2 / -2.
5. Kiểm: `getComputedStyle` của phần tử trong iframe `#site-iframe-next` (gridRowStart/ColumnStart/…) đúng.
6. **Vị trí Desktop kế thừa xuống Tablet/Mobile.** Đặt xong Desktop thì chuyển Mobile và đặt lại cho từng khối (thường `2 / -2`, xếp hàng 1, 2…), kể cả khi trước đó Mobile tự xếp đúng nhờ auto-placement.

Không reload tab Designer (mất MCP Bridge App). Lỡ reload / Bridge báo mất kết nối → mở lại URL Designer kèm tham số `&app=` của MCP Bridge (luật project P0), chờ ~10s. Canvas trễ sau MCP: chờ, đừng reload.

Designer đang mở component (anh đang sửa) → dừng, hỏi anh.

## 6. So với Figma (bắt buộc trước khi báo xong)

1. Đo canvas: đọc `~/skills/webflow-harness/skills/webflow-section-build/scripts/canvas-measure.js`, sửa `SECTION`/`SELS`, dán vào `mcp__Claude_Browser__javascript_tool` (tab Designer). Số ra theo px thiết kế (1920/393), so thẳng với `sec-<id>.txt`. Lệch > 4px → tìm nguyên nhân (hay gặp: margin của con + gap flex của cha cộng dồn) (rules §9: đo khoảng render, xét bù trừ).
2. **So hình:** chụp canvas cùng vùng (`computer zoom`) và đặt cạnh `sec-<id>.png`. Kiểm: hình cắt, lớp xoay, lớp trang trí, dải chéo ranh giới, chỗ ngắt dòng tiêu đề. Khớp số mà lệch hình = chưa xong.
3. Làm cả Desktop và Mobile (canvas Mobile rộng 640 → hệ số 393/640 đã tính trong script).
4. **Bắt buộc:** chạy các quality gate liên quan trong `~/skills/webflow-harness/core/quality-gates.md` (tối thiểu: 1 đồng bộ Designer, 3 text-component, 4 ngắt dòng, 7 screenshot 834/393, 11 publish + live). Chưa qua gate thì chưa được báo xong (ACT run-009).

## Copy section từ trang mẫu (trang mới cùng dạng, rules §12)

1. Copy section từ trang mẫu; **nhân bản từng class** sang `<trang>-<s>-<phần tử>` với đúng giá trị `main`/`medium`/`small` (biến ghi lại bằng `variable_as_value`, bỏ grid placement của class); `set_style` phần tử sang class mới; class trang mẫu giữ nguyên.
2. Chỉnh class mới theo Figma trang mới (Desktop + Mobile).
3. Grid child theo phần tử không đi theo class: kiểm `#w-node` từng khối ở mọi breakpoint, đặt lại khi thiếu.

## 7. Báo lại

- Nếu phải làm lại, hoặc anh báo sai: mở harness run trong `.harness/runs/` của project (vòng lặp: `~/skills/webflow-harness/core/harness-loop.md`).

Dọn file tạm (rules §13, gate 13): xoá `/tmp/wf-fig`, `/tmp/wf-img` của section, log debug, file `.bak`.

Ngắn: đã dựng gì, số lệch còn lại và lý do (thường do component dùng chung), việc anh cần làm (Grid child chưa đặt được). Publish Webflow rồi kiểm tra trang live.

Rút ra bài học mới (lỗi anh bắt được, bước thiếu) → sửa lõi/luật project/skill/check ngay (dùng chung → lõi + `CHANGELOG.md`; chỉ site này → luật project).
