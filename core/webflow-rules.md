# Webflow rules (lõi dùng chung)

Luật hiện hành để dựng site Webflow từ Figma, dùng cho mọi project. Giá trị riêng của từng site (ID, file Figma, biến, bảng màu, thang chữ, component, mẫu Tablet, di sản) nằm ở **file luật project** (`.claude/rules/<project>-rules.md`), file đó thắng khi khác với lõi.

**Quy trình:** nhận trang mới → skill `webflow-page-intake` (quét cả trang, đối chiếu kho `docs/inventory.md`, anh duyệt quyết định component / layout / assets / CMS §14 / form / global / micro interaction / micro animation, lập plan) → từng section bằng skill `webflow-section-build` → gate → cập nhật kho để trang sau dùng lại. Sửa một section lẻ thì vào thẳng `webflow-section-build`.

Kiểm trước khi báo xong: `core/quality-gates.md`.

Phiên được tự cải tiến lõi, skill và check khi rút ra bài học mới: sửa thẳng vào mục liên quan, không thêm mục "lịch sử", ghi một dòng vào `CHANGELOG.md`. Bài học chỉ đúng cho một site → file luật project, không ghi vào lõi.

---

## 1. Đơn vị và lưới

- Canvas Desktop 1920: `html { font-size: 0.5208333333vw }` → 1rem = 10px. Tablet `medium` ≤991px (`1.0090817356vw`); Mobile `small` ≤767px (`2.5445292621vw`, Figma mobile 393px → 1rem = 10px). Không dùng `tiny`.
- px Figma ÷ 10 = rem. Line-height không đơn vị; letter-spacing Figma (`-3`, `6`…) là % → `em` (`-0.03em`, `0.06em`). Viền 1px = biến `Border/Size`.
- `container.grid`: 16 / 8 / 4 cột, padding `6rem / 2.4rem / 1.6rem`, gap `1.6rem` (biến `Container/*`, max-width 1920px). 18 rãnh: đệm trái + 16 cột + đệm phải.
- Cột ở 1920: rộng 97.5, bước 113.5, cột n bắt đầu x = 60 + (n−1)·113.5. Từ khung Figma: cột đầu = round((x−60)/113.5)+1; cột cuối = round((x+w−44)/113.5). Cột Figma a–b → CSS `grid-column: a+1 / b+2`; cột 16 kết thúc `-2`; cả nội dung `2 / -2`; tràn mép (x = 0, rộng 1920) `1 / -1`.
- N cột rộng = `calc(var(--container--one-column) * N + var(--container--column-gap) * (N − 1))`; N = round((w + 16) / 113.5).

## 2. Biến

- Bộ biến chuẩn: **`Global`** (Desktop/Tablet/Mobile: `Container/Max width|Padding|Column|Column gap|Width|One column`, `Font/*`, `Border/Size` = `max(1px, .1rem)`), **`Color`** (palette thô + semantic `Surface/*`, `Text/Primary|Muted`, `Alpha/*`, `Border/*`), **`Theme`** (mode theo màu nền: `Bg`, `Text`, `Muted`, `Accent`, `Button bg`, `Button text`, `Border`, `Button hover`). Danh sách cụ thể + bảng màu Figma → Webflow: luật project.
- Màu/font/viền luôn gắn **biến thật** (`variable_as_value`), không gõ hex/`var(--…)`. Hex chỉ trong svg nhiều màu cố định.
- Spacing là số rem gõ thẳng (không có biến spacing / font-size). Ngoại lệ dùng `Container/*`: gap lưới con khớp gutter (`Column gap`), padding dải cuộn ngang tràn mép (`Padding`), bề rộng 1 cột (`One column`).
- Biến Figma chưa có trong bảng màu project: so mã hex với palette; trùng thì dùng, không trùng thì hỏi anh. `#d9d9d9` là placeholder Figma, không đưa vào.

## 3. Đặt tên

- kebab-case, `<trang>-<section>-<phần tử>[-<con>]`, tiền tố trang ngắn (danh sách tiền tố: luật project).
- Hậu tố: `-wrap`, `-inner`, `-list`, `-item`, `-cms`, `-title`, `-desc`, `-label`, `-txt`, `-links`, `-btn`, `-ic`, `-img-wrap`, `-img`, `-bg`, `-logo`.
- Combo trạng thái/thứ tự tên ngắn, không lặp tiền tố: `.active`, `.tab-N`, `.step-N`, `.logo-N`, `.first|second|third`, `.light`, `.flip`.
- **Một class = một vai trò.** Không dùng lại class bọc tiêu đề section cho list, tiêu đề hay mô tả của item (`-title` section ≠ `-item-title` ≠ `-item-desc` ≠ `-list-wrap`). Class lồng trong chính nó → selector animation bắt nhầm (chữ tách 2 lần, kẹt ẩn), sửa một vai trò (max-width) làm hỏng vai trò khác. Kiểm: `checks/nested-class.js`.
- Utility dùng chung không tiền tố. Không tạo class trùng kiểu `xxx 2`.
- JS dùng `data-*`: `data-section="dark|light"`, `data-header`, `data-barba*`, `data-marquee="list|item"`, `data-filter`.

## 4. Khung trang và section

```
Body.body > Global (instance) + div.body-inner
├─ div.header > Header (instance, variant Dark/Light)
└─ div.main[data-barba=wrapper] > div.main-inner[data-barba=container, data-barba-namespace=<trang>, data-header=dark]
   ├─ HtmlEmbed.page-css.embed-css
   ├─ div.<trang>-<s>-wrap > section.<trang>-<s>[data-section] > div.container.grid (+ .full-h ở hero)
   ├─ div.<trang>-cta-wrap > Section CTA
   └─ div.<trang>-footer > Footer
```
- **Body element luôn có class `body`** (cùng tên với trang mẫu của site). Trang tạo mới qua MCP/Designer có Body trống class → gắn ngay khi tạo trang. JS dùng `.body` để khoá cuộn khi mở menu và nhả khoá cuộn lúc tải trang; thiếu class thì trang vẫn cuộn sau menu. Check: `run-gates` → `bodyClass`. MCP không gắn được: `set_style` trên Body báo "This element doesn't support styles", trang `create_page duplicateOf` cũng ra Body không class → gắn trong Designer (chọn Body ở Navigator → gõ class).
- Con trực tiếp của `section`: `container.grid`, `section-edge`, và lớp nền/trang trí **phủ cả section** (absolute, `inset 0` hoặc theo %). Còn lại nằm trong `container.grid`.
- Nền/ảnh tràn: **xem design để quyết**, không có mặc định:
  - Phủ cả section, gồm cả vùng padding trên/dưới của section → con của `section` (ngoài container), vd `b2b-partner-bg`.
  - Chỉ chiếm một (vài) hàng của lưới, tràn ngang ra mép → trong `container.grid`, `1 / -1` theo hàng của nó, vd `cta-bg`.
- Khối nội dung trong `container.grid`: `2 / -2` khi rộng cả vùng nội dung, hoặc theo cột Figma; `1 / -1` chỉ khi tràn ra ngoài padding container (x = 0, rộng 1920).
- Khối ngữ nghĩa (`-text-wrap`, `-list`, `-visual`, `-img-wrap`, `-story`…) là **con trực tiếp của `container.grid`**, vị trí bằng Grid child theo phần tử (mục 8). **Không** bọc nhiều khối vào div trung gian / subgrid / `-main`; không tạo div không class.
- Khoảng cách giữa section = padding của section (không margin giữa wrap). Desktop: pt/pb = khoảng Figma từ mép section tới khối đầu/cuối (thường 160). Mobile: 60, hoặc 100 khi section có `section-edge`. Không padding ngang trên section.
- Nền section: section màu → `background-color: Theme/Bg` + Theme mode trên class section; section sáng → `Theme/Bg` (White) hoặc màu nền sáng của project.
- Khi dựng section, **so với các trang đã làm** của site: dải chéo, clip-path, nền chuyển tiếp ở trang khác có thì trang mới cũng phải có.

### Dải chéo `section-edge`
- Trong Figma dải chéo thường nằm ở **đáy section trước** (frame `Background` 1920×80). Webflow: `div.section-edge[.flip].<màu nền section trước>` là **con đầu của section sau**; chuyển phần chiều cao đó từ `padding-bottom` section trước sang `padding-top` section sau (Desktop 8rem, Mobile 4rem).
- Mặc định = dải dày bên phải; `.flip` = dày bên trái. Màu là combo theo màu nền (danh sách: luật project); cần biến thể mới thì thêm combo vào `section-edge`.

## 5. Chữ

- **Chữ thường = instance `Text`**: `Content`; `Variant` = `Standard` (Sans) / `Label` (mono) / `Heading` (serif); `Class` = chỉ class dùng chung (không `txt`, không class section): `fs-*`, `fs-*-tb|-mb`, `fw-*`, `label mono`, hoặc `heading hN|display-*`. Xuống dòng cứng = `\n` trong Content (ra `<br>`). **Kiểm bắt buộc:** `checks/text-component.js` (quality gate).
- **Ngoại lệ duy nhất:** đoạn có chữ đậm **giữa câu** (Content của `Text` không chứa được phần tử con) → Text Block `div.txt fs-*` (không component) + `Strong` gắn class weight theo Figma (550 → `fw-semi`) bên trong. Cụm đậm đứng riêng dòng thì vẫn là `Text` riêng với class weight. Thêm div bọc của đoạn vào `allow` của `text-component.js`.
  - **Link giữa câu trong `Text` thì làm được**, không cần đổi sang Text Block: đặt `Content` = phần chữ trước link, rồi `data_element_builder` với `parent_element_id: {component: <pageId>, element: <instance>, prop: <id prop Content>}`, `append` link, rồi `append` `span` chứa phần chữ sau link. `TextLink` không nhận con (cần bọc thì `span` > `TextLink`). Không chạy khi prop đi qua `Text` lồng trong component khác (vd Answer của FAQ Item: báo "Text prop not found") → thử chèn trước khi cắt chữ gốc.
- Mỗi `Text` nằm trong div bọc `<trang>-<s>-<vai trò>` (`-label`, `-desc`, `-txt`); màu, max-width, margin của section đặt trên div bọc. Chữ nằm thẳng trong row/item (không có div bọc riêng) → thêm div bọc thì mới chỉnh được ngắt dòng; selector JS kiểu `:scope > .txt` phải sửa theo.
- Tiêu đề section = Heading thật (`heading h2`…) trong `div.<trang>-<s>-title`. Cấp thẻ theo cấu trúc trang, cỡ theo combo. Xuống dòng cứng bằng xuống dòng trong chữ.
- **Ngắt dòng (tiêu đề và chữ thường, mọi breakpoint):**
  - **Không để chữ mồ côi:** dòng cuối không được chỉ còn một từ.
  - **Ngắt theo cụm nghĩa, không ngắt giữa cụm:** "Meet the people behind / your certification", không ngắt thành "… behind your / certification". Tiếng Việt cũng vậy: "tao hình như / đang bị điên", không ngắt "tao hình / như đang bị điên".
  - **Cách chỉnh:** đổi `max-width` trên div bọc chữ ở breakpoint đó (ưu tiên khớp chỗ ngắt dòng trong Figma). Không chèn `<br>` khi chỉ cần chỉnh cho một breakpoint. Class bọc nhiều câu dài ngắn khác nhau thì một `max-width` không sửa được hết: `.txt` có `text-wrap: pretty` (bật trên class chung), phần còn lại báo anh. Dò `max-width` bằng cách thử từng bước 2px trong iframe ở đúng breakpoint, liệt kê mọi kiểu ngắt, chọn giữa khoảng cho ra kiểu đúng nghĩa; rem của site co giãn theo viewport thì đổi px → rem bằng `font-size` của `html` tại breakpoint đó.
  - **`max-width` không sửa được** (dòng trước dài hơn dòng mồ côi nên thu hẹp không đẩy chữ xuống, thường gặp cả ở Desktop): nối cụm không được tách bằng khoảng trắng không ngắt (nbsp, `\u00A0`) trong chữ, vd `Allied Health Education`, `and offerings`. Chỉ nối cụm danh từ / tên riêng / cụm cuối câu; không nối cả câu.
  - **Kiểm:** `checks/orphan-lines.js` ở 1920 / 834 / 393 cho cả `.heading` và `.txt`, rồi xem lại bằng mắt xem có ngắt đúng nghĩa không.
- **Weight** chỉ qua `fw-reg|med|semi|bold` (400/500/600/700). **Figma 550 → `fw-semi` (600).** `.txt` gốc = 400, không ghi `fw-reg`. Nhãn mono 500 → `label mono fw-med`. Heading weight theo combo cấp.
- **Text style Figma → class:** đọc tên style (`figma.getStyleByIdAsync(node.textStyleId).name`) trước khi coi một cỡ là "lệch thang". Heading sans (`Sans/Heading/hN`) = Text Standard + `heading hN` (`.txt` đứng sau `.heading` trong CSS nên vẫn sans); label sans = Standard + `label` (không `mono`); label mono = Label + `label mono fw-med`. Bảng tên style của site: luật project.
- **Cỡ Mobile của `Text`:** lấy bậc theo Figma desktop (14 xs, 16 sm, 18 md, 20 lg, 24 xxl). Nếu Figma mobile ≠ cỡ Mobile mặc định của bậc, thêm đúng một combo: 12 → `fs-xs-mb`, 14 → `fs-sm-mb`, 16 → `fs-md-mb`, 18 → `fs-lg-mb`, 22 → `fs-xxl-mb` (vd desktop 16 / mobile 16 → `fs-sm fs-md-mb`). Cỡ khác bảng → hỏi anh. Thang chữ cụ thể: luật project.
- **Cỡ Mobile của Heading:** combo `hN-mb` trên chuỗi heading, vd `heading h2 h1-mb`. Chuỗi combo phải tồn tại trước khi gắn: tạo `.heading.h2.h2-mb`… rỗng nếu `set_style` báo "styles not found".

## 6. Nút, link, component

- **Nút** = `Button` trong `Link Block.<trang>-<s>-btn` (link) hoặc `button.<trang>-<s>-btn` (hành động), các nút trong `div.<trang>-<s>-links` (flex, gap). Không thêm padding/màu lên instance.
  - Props: `Type` Filled / Outline / White; `Size` Medium (pad ngang 24) / Large (32); `Has Arrow`; `Content`.
  - Figma `fill` đen → Filled, `fill` trắng → White, `outline` → Outline; pad 32 → Large, 24 → Medium; `icon right` → `Has Arrow`. Bỏ qua prop `size` "52/40" của Figma.
  - Màu nút khác 3 kiểu → giữ `Type`, gắn **Theme mode** lên Link Block `-btn` hoặc khối cha.
- **Link chữ** = component `Link` trong Link Block; chữ đậm thì gắn `fw-*` vào prop `Class` của Link.
- Danh sách component có sẵn của site: luật project. **Tìm component sẵn có trước khi dựng** (FAQ Item, Student Story…); dùng đúng instance, không thêm instance rỗng (Video…) vào trong.
- Section có Collection List (CMS) **không** chuyển thành component được (giới hạn Webflow): dùng class chung không tiền tố (vd `testimonial-*`) + copy/paste trong Designer, JS dùng chung ở `src/components/`. Section đã có ở trang khác → bê sang, không dựng lại.
- **Hạn chế tạo component.** Chỉ tạo khi khối dùng ở **nhiều trang** hoặc là phần chung của site (nút, chữ, header, footer, CTA…), và hỏi anh trước. Khối lặp trong **một section** (thẻ, hàng, item) → copy phần tử + combo class (`.first`, `.step-N`…), **không** tạo component. Khi tạo: tên Title case theo vai trò; root class slug ngắn không tiền tố trang; con `<root>-<part>`; prop con gắn vào prop cha.
- **Màu theo ngữ cảnh = Theme mode** trên class bọc ngoài, không thêm variant. Variant chỉ khi hình dạng/cấu trúc khác. Prop bật/tắt kiểu boolean, ảnh kiểu image, link kiểu link.
- **Component dùng chung với trang cũ:** không sửa class/variant mặc định khi làm trang mới; chỉ sửa combo/variant riêng của trang đang dùng. Lệch nhỏ của component dùng chung so với Figma trang mới → báo anh, không tự sửa. Copy section từ trang mẫu thì dọn class thừa còn sót.

## 7. Ảnh, SVG, hình cắt

- **Ảnh do phiên làm:** xuất node ảnh Figma đúng size gốc ×2, nén webp (hoặc avif), upload (`create_asset` → POST S3), gắn `Image` class `img-df` + đúng một combo (`img-fill` lấp khung có chiều cao; `img-h` logo cao theo khung; không combo = rộng 100%), có `alt` mô tả ngắn tiếng Anh (ảnh trang trí alt rỗng). Script: skill `webflow-section-build`.
- Cấu trúc: `div.<p>-img-wrap` (tỉ lệ `aspect-ratio a / b`, overflow, hình cắt, nền) > `div.<p>-img` > `Image`. Logo: `div.<p>-logo` > `Image.img-df.img-h`. Hai bản Desktop/Mobile: hai div `hidden-mb` / `only-mb` cạnh nhau. Không dùng `background-image` cho ảnh nội dung.
- Ảnh trong component nhận qua prop `image`.
- Asset khác màu (logo xanh → đen): tìm bản tương ứng bằng hình dạng + kích thước (so alpha mask), không đoán theo tên file.
- Khối chép sang nền khác (logo/icon từ trang nền sáng sang ảnh/nền tối): kiểm độ tương phản trên screenshot; dùng bộ màu tương ứng, hoặc `filter: invert(100%)` trên div bọc khi anh đồng ý.
- **SVG** icon/hình đơn sắc: phần tử DOM `svg` class `svg`, `viewBox` gốc, `width="100%"`, không `height`, `fill="none"`, path `currentColor`; màu và kích thước trên div bọc `-ic`; trang trí thêm `aria-hidden="true"`. Không dùng Image/HtmlEmbed cho vector. **Icon luôn xuất SVG thẳng từ Figma**, không tự vẽ lại, không dựng bằng div line.
- Hình đặc trưng của brand (chấm/bullet/tick có hình riêng): luật project. Thấy phần tử nào khác node Figma (tròn thay elip, w = h, không xoay) → mở node kiểm lại trước khi giữ.
- **Hình cắt:** `<clipPath clipPathUnits="objectBoundingBox">` chuẩn hoá 0–1 trong `.svg-embed`; gắn bằng `clip-path: url(#id)` trên **class** (hiện ở Style panel > Custom properties; MCP `update_style` ghi vào đó). Không gõ `polygon()`/`inset()` mới. So hình cần cắt với clipPath có sẵn (danh sách: luật project): giống thì dùng lại, khác thì thêm clipPath mới, không sửa path đang dùng. Hình đổi theo breakpoint → ghi `clip-path` khác ở breakpoint đó.
- Lớp trong group bị mask Figma → đặt **trong** phần tử có `clip-path`; lớp ngoài group → đặt ngoài.
- Dựng đủ mọi trạng thái có trong design (disable, hover, active), vd nút prev/next slider.

## 8. Bố cục

- **Vị trí khối = Grid child theo phần tử** (Designer: Position Manual → `#w-node-…`), đặt ở từng breakpoint. MCP không làm được: phiên đặt bằng Designer trong trình duyệt của app (skill), hoặc ghi bảng vị trí cho anh.
- **Mọi con của `container.grid` đều Manual**, kể cả khối `2 / -2` (cột 2 / -2, hàng 1, 2, 3… theo thứ tự): không để Auto.
- **Cấm ghi lên class** `grid-column`, `grid-row`, `grid-area`, `-start/-end` (không hiện ở đâu trong Designer).
- Cụm tiêu đề trái + mô tả/nút phải trong một hàng (`-text-wrap`, `-head`, `-row`): `display: grid`, `grid-template-columns: 1fr auto`, `grid-template-rows: auto` (Mobile `1fr`). Không dùng flex `space-between`: split text làm rộng tiêu đề thay đổi, khối phải bị đẩy, animation giật.
- Hai khối đối nhau theo chiều dọc: flex column + `space-between`, không padding/margin lớn để đẩy. Ở Tablet cột thấp thì các khối dính nhau → Tablet chuyển `flex-start` + gap.
- **Width theo chế độ Figma:**
  - FILL → không width (một phần tử `flex 1` / `width 100%`); nhiều FILL cùng hàng → cha grid `repeat(N, minmax(0, 1fr))`, con không width; gap âm (chồng mép) → thẻ 2…N `margin-left` âm.
  - HUG → không width/height.
  - FIXED đúng N cột → con của `container.grid`: chỉ trải N cột; trong cha khác: `calc` N cột (mục 1).
  - FIXED kích thước nội tại (icon, logo, avatar, vòng, ô số, nút, hình trang trí) → rem.
  - FIXED khối chữ không khớp cột → `max-width` rem trên div bọc chữ; kiểm chỗ ngắt dòng.
  - Khối con FIXED **chiều cao** trong thẻ lặp (vd khối giá cố định 186px) → giữ height đó: chữ ở các thẻ cùng hàng thẳng nhau. Đo **cùng một phần tử con ở mọi thẻ anh em** (y so với thẻ), không chỉ đo đỉnh thẻ.
  - Hàng FIXED N cột + `SPACE_BETWEEN` → track `calc` N cột + `justify-content: space-between`, không chia `1fr` đều (lệch khoảng cách giữa các ô).
- Track lưới dùng `fr` / `calc` theo biến cột, không track rem. Lưới con tạo qua MCP luôn ghi `grid-template-rows: auto` (hoặc đúng số hàng).
- So cột Figma: lấy **phần tử con rộng nhất** (thường là tiêu đề), không lấy khung bọc; luôn kiểm chỗ ngắt dòng sau khi đổi.
- Lớp trang trí: absolute trong khối của nó, đơn vị % của cha (+ `aspect-ratio`); nội dung chữ/nút không absolute. Lớp xoay sát mép màn hình (blob) ở Mobile: bounding box sau khi xoay không được vượt viewport (trang rộng thêm vài px, nút menu header bị cắt) → kiểm `documentElement.scrollWidth` = viewport.
- Lớp `absolute` trong khối có padding mới thêm ở một breakpoint (vd dải cuộn ngang Tablet có `padding-left`): `left` tính từ mép padding-box nên lệch đúng bằng padding → ghi `left` breakpoint đó = giá trị gốc + padding, đo lại mép.
- Khối thò ra ngoài section (ảnh chồng lên section trên…): con của `container.grid`, `position: absolute` + Grid child theo cột Figma (vùng lưới thành khung chứa: `width 100%` = đúng N cột), `top` âm tính từ đầu container (= y Figma − padding-top section), `z-index` 2.
- **Lớp xoay:** kích thước = `width/height` thật của node (không phải bounding box), `transform: rotate(<−rotation Figma>deg)`, tâm lấy từ giữa bounding box.
- Chồng nhiều mục (testimonial, tab): grid stack (`grid-area 1/1/2/2`), đổi bằng `opacity` + `pointer-events`. Marquee: `-cms[data-marquee=list] > -list[data-marquee=item]`, JS tự nhân bản.
- Slider: dùng Swiper có sẵn (không tự viết); kiểm slide cuối không trượt thừa (`slidesPerView`, spacing, mask mép); slider 1 item → ẩn nút điều hướng.

## 9. Chuyển đổi Figma → Webflow

| Figma | Webflow |
|---|---|
| Auto-layout H / V | `display: flex` row / column |
| `itemSpacing` | `column-gap` (row) / `row-gap` (column), ÷10 rem |
| Gap lớn trong khung FILL | `justify-content: space-between` |
| Padding frame | padding cùng giá trị |
| Chiều cao FIXED (nút, chip) | padding dọc = (H − cỡ chữ × lh) / 2 (nút 52 → 1.5rem; mobile → 1.2rem) |
| Radius 99/999 | `9.9rem`; còn lại ÷10 |
| Component Figma dùng lại | component Webflow cùng vai trò (bảng ánh xạ: luật project) |
- Ghi tên longhand đúng tên Style panel dùng: **gap = `grid-column-gap` / `grid-row-gap`** (ghi `column-gap`/`row-gap` sẽ rơi xuống Custom properties, anh không sửa được ở ô Gap), `flex-grow|shrink|basis`, từng cạnh padding/margin/radius/border; viền tách `border-*-style|width|color`.
- **Thấy gap/padding khác Figma: đo khoảng render trước khi sửa.** Bù trừ hợp lệ (gap trên khối 1 con, margin + gap cộng lại, đệm bù hình tràn) thì giữ. Chỉ là lệch khi khoảng render và chiều cao tổng section đều khác.
- **Đối chiếu là đo từng giá trị** Figma vs Webflow để tìm chỗ lệch, không liệt kê luật. Kiểm cả **số dòng** của mọi khối chữ (chữ hẹp hơn khung 0.6px thì trình duyệt không ngắt → thêm `max-width`).

## 10. Responsive

- Thứ tự: Desktop → Mobile (`small`) → Tablet (`medium`).
- **Mẫu Tablet = trang anh tự làm** (luật project ghi trang nào). Section cùng dạng → đo trang mẫu ở 834 (Grid child cột/hàng, margin, width) và chép y hệt; không lấy trang do phiên làm làm mẫu, không tự nghĩ bố cục.
- Tablet (trang mới): spacing/size rem = Desktop ÷ 1.618 (làm tròn 0.1rem); **không chia font-size** (giữ chữ dễ đọc). Ngoại lệ giữ giá trị Desktop ở Tablet:
  - phần tử đi kèm dòng chữ (chấm, tick, icon cạnh chữ);
  - **gap/margin giữa các khối chữ** (chia ÷1.618 làm tiêu đề dính mô tả vì cỡ chữ giữ nguyên);
  - padding trong thẻ chồng/collage (vùng chồng scale theo khung, padding chia thì chữ lọt vào vùng chồng); mép trái/phải collage bằng nhau, không để `left` âm.
- Hero Tablet: padding-top phải lớn hơn chiều cao header (~12rem); kiểm đáy khối `aspect-ratio` so với đáy container `full-h`.
- Khối nhiều chữ hoặc collage ở Tablet chuyển sang 2/-2, không để nửa cột; dạng "5 thẻ bậc thang" xếp dọc full-width. Chữ trang trí nằm trong ảnh thì co theo tỉ lệ ảnh (badge giữ kích thước Desktop khi ảnh gần bằng Desktop).
- Ghi giá trị Tablet thì ghi luôn giá trị Desktop vào Mobile cho thuộc tính Mobile chưa có riêng, để Mobile không kế thừa Tablet. Preserve Mobile chỉ ghi giá trị Mobile đang hiển thị thật (đo trước khi ghi); combo phải kiểm riêng.
- Lưới Tablet 8 cột: khối trái 2/6, khối phải 6/-2, khối chật (timeline, list dài) 2/-2; lưới con nhiều thẻ dùng `minmax(0,1fr)` hoặc 2×2. Sau khi đặt Grid child Tablet, kiểm Mobile: cột kế thừa Tablet (6/-2) sẽ làm khối rộng 0 nếu Mobile chưa có cột riêng.
- Mobile lấy số đo rem từ frame Figma mobile; không tự suy tỉ lệ. Không có Figma mobile → hỏi.
- Khối về `2 / -2` và xếp lại hàng bằng Grid child ở Mobile; lưới danh sách đổi flex column / `1fr 1fr` theo Figma.
- Ẩn/hiện: `hidden-mb` / `only-mb` / `hidden-dsk`.
- Class dùng chung (`fs-*`, `heading`, `label`, `section-edge`) đã có giá trị Tablet/Mobile: không sửa trong phiên section.
- Sau mỗi đợt Tablet: screenshot mọi section ở 834/393 và chạy `checks/stack-gaps.js` trên mọi trang mới, không sửa từng chỗ anh báo.

## 11. Ranh giới MCP ↔ Designer

| Thuộc tính | Được ghi qua MCP lên class? |
|---|---|
| Có ô trong Style panel (layout, spacing, size, position, typography, background, border, effects, transform, variable mode) | Được |
| `clip-path: url(#id)` | Được (hiện ở Custom properties) |
| Thuộc tính khác không có ô (`mask`, `overflow-x`, `appearance`, `text-wrap`…) | Hỏi anh trước (hiện ở Custom properties) |
| `grid-column/row/area` | Cấm |
| Chuỗi có `undefined`/`NaN` | Cấm; đọc lại sau khi ghi |

- Attribute tên `style` bị Webflow cấm.
- `data_element_builder`/`set_style` coi danh sách class là chuỗi combo: chuỗi phải tồn tại. Class mới + CSS: `data_whtml_builder` (≤5 action/call), sau đó `update_style` với `variable_as_value` để gắn biến thật.
- MCP ghi `calc(… var(--x) …)` thành một biến duy nhất (mất calc): width N cột trong cha không phải lưới → gõ calc trong Designer hoặc tạm rem, đọc lại sau khi ghi.
- Gom nhiều action vào một call (20–40); đọc nhỏ (`include_properties` chỉ khi cần, `limit`, `scope`). Mẹo tốc độ: `core/webflow-mcp-speed-tips.md`.
- Sửa attribute/setting phần tử cũ có thể báo `[Conflict] … component map`: đặt ngay lúc tạo phần tử, hoặc ghi nhiều key trong **một** `set_settings`.
- **Ghi class khi Designer đang mở trang khác thì canvas không cập nhật** (canvas giữ giá trị cũ; anh sửa tiếp trên canvas cũ có thể ghi đè ngược). Trước khi ghi: `designer_tool switch_page` sang đúng trang; canvas vẫn cũ thì reload Designer và đo lại trong `#site-iframe-next`.
- CMS qua MCP (Collection List, bind): §14.
- `<form class=…>` qua `data_whtml_builder`: class rơi vào Form Block (div `.w-form`), thẻ `<form>` không có class → gap/flex của form không áp lên con. Sau khi dựng: gắn class lên phần tử FormForm, Form Block dùng class riêng `margin-bottom: 0` (`.w-form` mặc định 15px).
- **Option của `<select>` (FormSelect) chỉ có lúc tạo**: setting không có key option để sửa sau. Đổi danh sách → tạo lại bằng `data_whtml_builder` (`<select>` + `<option>`, `before` phần tử cũ) rồi xoá phần tử cũ; sau đó gán lại **đúng chuỗi class cũ** (`set_style`, kể cả `w-select`) và `name` (builder đặt `Field`). Không đẩy danh sách sang JS. Trước khi kết luận "MCP không làm được", xem phần tử đó ban đầu được tạo bằng cách nào.

## 12. Dựng trang mới bằng copy section

Quy trình từng bước ở skill `webflow-section-build` (mục "Copy section từ trang mẫu"). Cốt lõi: nhân bản class sang tiền tố trang mới, không sửa class của trang mẫu.

## 13. Dọn file tạm khi xong việc

File sinh ra để phục vụ implement (spec/ảnh tham chiếu Figma theo section, `progress.md`, brief, bản dump design system, script debug, log tạm chèn vào code, file `.bak`, thư mục `/tmp/wf-fig`, `/tmp/wf-img`) **phải xoá khi task xong**, cùng lượt báo xong (anh chốt 2026-11-27).
- Ghi vào chỗ tạm (`/tmp/wf-*`), không rải vào repo. Bắt buộc phải để trong repo thì gom một thư mục và nêu tên trong báo cáo.
- Không xoá: code đang chạy (`src/`), docs/harness (`docs/`, `.harness/`, luật, skill), log do công cụ tự ghi (vd `design/figma*.jsonl` của bridge Figma), file luật project trỏ tới, build output tái tạo được (`dist/`).
- Kết quả một lần đáng giữ (audit, đối chiếu) → chuyển vào `docs/archive/`, không để rời.
- Kiểm: gate 13 (`core/quality-gates.md`).

## 14. CMS: đánh giá từng case, anh duyệt

CMS không mặc định làm sau UI, cũng không mặc định dùng cho mọi list. Khi lên bảng dựng một trang/section, **đánh giá từng khối nội dung** rồi đưa anh bảng đề xuất; anh **duyệt** (dựng CMS cùng lúc với UI) hoặc **từ chối** (dựng tĩnh). Không tự tạo collection khi chưa được duyệt.

**Nên CMS khi có ít nhất một dấu hiệu:**
- Trang template của collection (bài blog, chi tiết chương trình, hồ sơ…) → bắt buộc CMS.
- Cùng dữ liệu xuất hiện ở **nhiều trang/section** (team member, testimonial, chương trình, đối tác, logo, thông tin liên hệ/giá dùng xuyên suốt).
- Người sửa nội dung sẽ thêm/bớt/sửa thường xuyên, hoặc số mục sẽ tăng.
- Cần lọc/sắp xếp/nhóm theo thuộc tính (category, leadership/mentors…).

**Để tĩnh khi:** nội dung chỉ thuộc một section, ít thay đổi, cố định theo thiết kế (vd 3 bước quy trình, câu hero).

**Bảng đề xuất gửi anh** (mỗi khối một dòng): khối/section · nội dung · đề xuất CMS / tĩnh · dấu hiệu (lý do) · collection mới hay dùng lại collection có sẵn (luật project liệt kê) · field chính · lọc/sắp xếp. Ghi quyết định của anh vào `docs/decisions/` hoặc luật project (collection có sẵn).

**Dựng case được duyệt:**
1. Tên collection, field, help text, chữ hướng tới người sửa nội dung viết **tiếng Anh**.
2. Collection có sẵn dùng được thì dùng lại, không tạo trùng.
3. Tạo collection + item (nhập nội dung từ Figma), publish item.
4. Collection List giữ cấu trúc `-list` → `-item` + class như bản tĩnh. Qua MCP: `CMSCollection` → `set_settings` **một lần** gồm `source` `{collectionId}` + `sort` `[{fieldSlug, direction}]` + `filters` `[{fieldSlug, operator, value}]` (ghi riêng lẻ báo Conflict); DynamoItem làm template; bind ảnh bằng setting `assetId` (cms), chữ bằng prop `Content` của `Text` (`bindable` cms).
5. Section có Collection List không chuyển thành component được (§6): class chung + copy/paste, JS chung ở `src/components/`.
6. Kiểm như mọi section: layout 1920/834/393 với số item thật, selector JS/trigger (gate 8; Collection List thêm lớp `w-dyn-*`), animation (gate 9), `run-gates.js` không hồi quy.

**Case bị từ chối:** dựng tĩnh theo dạng `-list` → `-item` cùng cấu trúc, để sau này chuyển CMS không phải dựng lại.
