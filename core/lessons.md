# Lessons dùng chung (mọi site Webflow)

Lỗi đã gặp và cách tránh, gom từ các project. Mỗi dòng: **lỗi**, rồi *cách tránh*, kèm `§` của `core/webflow-rules.md` khi đã thành luật và tên project + run gốc khi có. Bài chỉ đúng cho một site nằm ở `docs/memory/lessons.md` của project đó.

## 1. Hình dạng và asset
- **Hình đặc trưng của brand bị dựng thành hình tròn / sai opacity** (ACT: chấm hero vẽ tròn 8×7, opacity 0.5; Figma là elip 6.4×4.8 xoay 30° đen đặc). *Dựng đúng w/h của node, `rotate(−rotation)`, lấy màu và opacity từ node; thấy phần tử nào khác node thì mở Figma kiểm lại.* (§7, luật project)
- **Khung ảnh dựng sai hình so với design** ("hình tròn này có giống design đâu"). *So hình với clipPath có sẵn; khác thì thêm clipPath mới.* (§7)
- **Trang này thiếu clip-path / dải chéo mà trang khác có.** *Khi dựng section, so với các trang đã làm.* (§4)
- **Icon tự vẽ lại (tick) hoặc dựng bằng div line (plus FAQ) nhìn thô, sai design.** *Icon luôn xuất SVG thẳng từ Figma*, chỉ đổi `fill` sang `currentColor`; selector animation trong `css-global` phải trỏ đúng class mới. (§7)
- **Nút prev/next slider khác design, thiếu trạng thái disable.** *Dựng đủ các trạng thái trong design.* (§7)
- **Đoán asset khác màu theo tên file** (logo xanh → đen). *So hình dạng và kích thước (alpha mask).* (§7)
- **Ảnh không đúng size gốc / chưa nén / thiếu alt.** *Xuất ×2 size gốc Figma, webp/avif, alt tiếng Anh.* (§7)
- **`clip-path` gõ `polygon()`.** *Chỉ `url(#id)` ở Custom properties.* (§7)

- **Xuất nhiều SVG trong một `figma.sh exec-js` treo >120s, khoá ghi của file bị giữ** (ACT Tuition; gỡ bằng `figma-agent job <id> --force-release`). *Một node mỗi lần gọi, `exportAsync({format:'SVG_STRING'})` ~20ms.* (skill section-build §4)

## 2. Đối chiếu Figma
- **Chỉ liệt kê luật thay vì so sánh.** *Đối chiếu từng giá trị Figma với Webflow để tìm chỗ lệch.* (§9)
- **Sửa gap vì thấy khác Figma, trong khi gap đó đang bù cho spacing bên cạnh.** *Đo khoảng render trước khi sửa.* (§9)
- **Tiêu đề Webflow 1 dòng, Figma 2 dòng** (chữ hẹp hơn khung 0.6px nên trình duyệt không ngắt). *Kiểm số dòng của mọi khối chữ*; cần thì thêm `max-width`. (§9)
- **Lấy cột theo khung bọc nên rộng sai.** *Lấy theo phần tử con rộng nhất*, rồi kiểm chỗ ngắt dòng. (§8)
- **Cỡ chữ Mobile lệch Figma** (sm Mobile phải 16px nhưng class 14px). *Thêm combo* `fs-sm fs-md-mb`; heading `heading h2 h1-mb`. (§5)
- **Line-height heading Mobile chưa khớp Figma mobile.** *Sửa ở class dùng chung*, theo frame mobile. (§5)
- **Figma weight 550 quy về 500.** *550 → `fw-semi` (600).* (§5)

- **Chỉ đo đỉnh khối, bỏ qua căn trong thẻ.** Giá 3 thẻ lệch nhau (Figma khối giá FIXED 186px), 3 bước Enroll lệch 19/38px (Figma SPACE_BETWEEN). *Đo cùng phần tử con ở mọi thẻ anh em; đọc layoutSizing FIXED và primaryAxisAlign của khung cha.*
- **Logo đen chép sang hero ảnh tối.** Gate không kiểm tương phản. *Xem screenshot từng section; khối chép từ trang khác phải kiểm màu nền mới.*
## 3. Chữ
- **Dựng chữ bằng `div.txt` gõ tay (whtml) thay vì instance `Text`** (ACT run-009, anh bắt trên 2 trang). *Mọi chữ thường là instance `Text`; kiểm bằng `checks/text-component.js` trước khi báo xong.* (§5, gate 3)
- **Chữ đậm giữa câu.** *Text Block `div.txt` + `Strong.fw-semi`, không component; thêm vào `allow`.* (§5)
- **Chữ mồ côi ở chữ thường (không chỉ tiêu đề).** *Quét cả `.txt` ở 1920/834/393. Chữ không có div bọc riêng → thêm div `-label`/`-txt`; sửa selector JS `:scope > .txt` theo.* (§5, gate 4)
- **Một `max-width` cho class bọc nhiều câu khác độ dài không sửa hết mồ côi.** *`text-wrap: pretty` trên `.txt` (anh duyệt), phần còn lại báo anh.* (§5)
- **Đề xuất class mới cho cỡ chữ "lệch thang" trong khi class sẵn có khớp** (ACT Tuition, anh bắt). *Đọc tên text style Figma (`getStyleByIdAsync(textStyleId).name`) rồi map: sans heading → Standard + `heading hN`, label sans → Standard + `label`, label mono → Label `label mono fw-med`.* (§5)
- **`data_whtml_builder` bỏ mất chữ của heading có `<br>`.** *Dựng xong thì `data_element_tool > set_text` với `\n`; `\n` ra ký tự xuống dòng thật (không phải `<br>`) nên div bọc tiêu đề cần `white-space: pre-line`, đo lại số dòng.*
- **Tiêu đề thẻ: chọn sai kiểu phần tử.** *Xem trang đã làm dựng cùng vai trò thế nào trước (ACT: Heading thật `h3.heading h6 h5-mb`, không phải `Text`).* (§5)

## 4. Layout
- **Set width cứng cho từng cột** khi chỉ cần chia đều. *FILL nhiều phần tử cùng hàng → cha `repeat(N, minmax(0,1fr))`.* (§8)
- **Ghi `grid-column` / `grid-area` vào class** khiến anh không sửa/xoá được. *Chỉ dùng Grid child Manual.* (§8, §11)
- **Để Auto cho cụm `2 / -2`.** *Mọi con của `container.grid` đều Manual.* (§8)
- **Cụm tiêu đề trái + nội dung phải dựng bằng flex `space-between`** nên giật khi split text. *Grid `1fr auto`*, Mobile `1fr`. (§8)
- **Lưới tạo qua MCP thiếu `grid-template-rows`** nên hàng giãn sai. *Luôn ghi `grid-template-rows: auto`*; không vá bằng cách đổi vị trí phần tử. (§8)
- **Cho rằng nền luôn `1 / -1` trong container.** *Xem design:* nền phủ cả padding của section thì đặt ngoài container. (§4)
- **Hai đoạn mô tả lệch nhau** vì `max-width`. *Ở Tablet chia đều 2 cột*, bỏ `max-width`.
- **Slider trượt thừa ở slide cuối.** *Kiểm `slidesPerView` / spacing ở slide cuối*, mask gradient ở mép. (§8)
- **Student Story lỗi layout trong FAQ.** *Dùng đúng instance component*, không thêm Video instance rỗng. (§6)
- **Lớp `absolute` trong dải cuộn ngang Tablet lệch đúng bằng padding của dải** (ACT Home KPIs wedge lệch 20px). *`left` Tablet = Desktop + padding dải*, đo lại mép. (§8)

## 5. Responsive
- **Tablet: chấm/tick thu nhỏ ÷1.618 trong khi chữ giữ nguyên** nên lệch. *Phần tử đi kèm chữ giữ kích thước Desktop.* (§10)
- **Tablet: header đè hero; thẻ hero tràn xuống section dưới.** *Padding-top hero > chiều cao header*; kiểm đáy khối `aspect-ratio` so với `full-h`. (§10)
- **Tablet: hàng 2 thẻ tràn khỏi cột.** *Xếp thành cột khi chật.*
- **Font-size ÷1.618 ở Tablet làm chữ quá nhỏ.** *Không chia font.* (§10)
- **Mobile kế thừa vị trí Tablet 6/-2 nên khối rộng 0.** *Đặt cột riêng cho Mobile.* (§10)
- **Ảnh/khối chỉ hợp Mobile.** *Hai bản `hidden-mb` / `only-mb` cạnh nhau.* (§7)
- **Preserve Mobile ghi giá trị Desktop vào combo `.step-N`** làm lệch bậc thang (95/71/48/24px). *Chỉ ghi giá trị Mobile đang hiển thị thật, đo trước khi ghi; combo kiểm riêng.* (§10)
- **Badge/chữ trang trí trong ảnh** co sai. *Ảnh Tablet gần bằng Desktop thì badge giữ kích thước Desktop* (ACT: tỉ lệ badge/vòng 0.41 Desktop, 0.36 Tablet). (§10)
- **"5 thẻ bậc thang" ở Tablet giữ lưới 5 cột.** *Xếp dọc full-width.* (§10)
- **Tablet: tiêu đề dính mô tả (8px thay vì 16px) ở 14 cụm** do chia khoảng giữa khối chữ ÷1.618. *Gap giữa các khối chữ giữ Desktop; sau mỗi đợt Tablet chạy `stack-gaps.js` trên mọi trang mới, không sửa từng chỗ anh báo.* (§10)
- **`space-between` trong cột:** Tablet cột thấp thì khối dính nhau. *Tablet chuyển `flex-start` + gap.* (§8)
- **Collage thẻ chồng ở Tablet:** padding chia 1.618 nhưng vùng chồng scale theo khung → chữ lọt vào vùng chồng; mép trái/phải lệch vì `left` âm. *Giữ padding Desktop, hai mép bằng nhau.* (§10)
- **Tự nghĩ bố cục Tablet thay vì theo trang anh đã làm** (ACT: anh nhắc 3 lần; lấy nhầm trang do phiên làm làm mẫu). *Đo trang mẫu Tablet ghi trong luật project ở 834 rồi chép y hệt.* (§10)
- **Khoảng chữ Tablet bị chia ÷1.618 sót ở 11 class trên 5 trang** dù đã có luật (ACT run-010): gate 5 cũ đo hộp phần tử nên báo hàng trăm cặp nhiễu (path SVG, dòng split, hàng list), không ai đọc nổi. *Đo khoảng giữa glyph và so với Desktop (`stack-gaps.js` `compare`); sửa Tablet = giá trị Desktop, ghi luôn Mobile nếu Mobile đang kế thừa.* (§10, gate 5)
- **Một class dùng cho 4 vai trò** (ACT `cer-who-title`: tiêu đề section, bọc list, tiêu đề + mô tả item) → tiêu đề item bị split 2 lần, kẹt ẩn ở Tablet/Desktop; sửa chữ mồ côi bằng max-width trên class đó làm list Mobile hẹp 280px. *Một class một vai trò; `nested-class.js`; trước khi đặt max-width lên class, đếm số phần tử dùng nó.* (§3)
- **Instance `Text` thừa còn nội dung mặc định "Text"** sau đợt chuyển chữ hàng loạt. *Sau mỗi đợt chèn instance, quét trang live tìm `[data-wf--text--variant]` có chữ đúng bằng "Text".*
- **Blob xoay ở Mobile làm trang rộng thêm 7px** (bounding box sau xoay vượt viewport). *Kiểm `scrollWidth` = viewport ở 393.* (§8)
- **Đo animation trên tab nền** → mọi phần tử báo kẹt (rAF bị dừng). *Front tab trước khi đo.* (gate 9)
- **Tablet bug do anh phát hiện, không phải phiên** (ACT run-007). *Screenshot mọi section ở 834/393 trước khi báo xong.* (gate 7)

## 6. Component và tái sử dụng
- **Tạo FAQ Item mới trong khi đã có component.** *Tìm component sẵn có trước.* (§6)
- **Tạo component cho khối chỉ dùng trong một section.** *Chỉ tạo khi dùng nhiều trang và hỏi anh trước.* (§6)
- **Dựng lại section đã có ở trang khác.** *Bê sang*; section có CMS dùng class chung + copy. (§6)
- **Sửa component mặc định ảnh hưởng trang cũ.** *Chỉ sửa combo riêng của trang mới.* (§6)
- **Class thừa còn sót khi copy section.** *Dọn sau khi copy.* (§6, §12)
- **Ghi class khi Designer đang ở trang khác → canvas giữ giá trị cũ, anh thấy layout sai.** *`switch_page` trước khi ghi; canvas cũ thì reload Designer.* (§11, gate 1)
- **CMS help text viết tiếng Việt.** *Tiếng Anh.* (§14)
- **`data_whtml_builder` tạo phần tử với combo chưa tồn tại (vd `x` + `hidden-mb`) → phần tử không có style.** *Tạo combo trước: `create_style` name=`hidden-mb`, parent_style_names=[`x`], properties rỗng.*
- **`set_style` trên Body báo "This element doesn't support styles"; trang `create_page duplicateOf` có Body không class.** *Gắn class trong Designer (Navigator → Body → gõ class).* (§4)

## 7. Animation
- **Thiếu counter ở các số thống kê.** *`CountUp` cho mọi stat*; không đếm số bước ("01") và giá tiền.
- **CountUp kẹt "0+"** khi section dựng lại giữa lúc đếm. *`CountUp` lưu số gốc vào `data-count-text` lần đầu.*
- **Thẻ hiện từng cái nên chậm.** *Chạy theo hàng ngang: bước giống nhau của mọi thẻ chạy cùng lúc*; khi đổi thứ tự, kiểm lại animation con.
- **Split text giật 1–2px sau revert.** *Tách theo dòng (`lines`).*
- **Làm tắt bằng abstraction tự chế (`autoPage`/`autoTweens`)** → sai thứ tự, sót phần tử, hero chậm 5s (ACT run-008). *"Làm giống trang đã làm" = chép đúng khung code của trang đó.*
- **Ảnh "đứng yên"** vì chỉ có opacity. *Ảnh lớn fade + trượt lên; chi tiết nhỏ chỉ fade.*
- **Chấm đứng yên khi chữ hai bên hiện dần.** *Mọi phần tử chạy theo thứ tự DOM* (kể cả `-dot`).
- **Chấm màu footer không animation.** *Cho chấm phóng lên trước nhãn cột.*
- **Animate cả khung video trong Student Story.** *Chỉ animate cả khối, rồi tới chữ.*
- **Card và tab cùng nhóm chạy tách rời.** *Chạy cùng nhau, stagger gần.*
- **Hero chậm 5s:** marquee nhân bản logo → mỗi bản sao một tween. *Cả dải `[data-marquee="list"]` fade một lần*; kiểm bằng đếm tween theo khối.
- **Marquee khởi tạo khi không cần.** *Dùng class `Marquee`, chỉ khởi tạo khi design cần (vd Mobile only).*
- **Shape/accent chạy sau cùng cả cụm, rồi gắn nhầm card theo số thứ tự, đứng yên khi card trượt** (ACT Home KPIs). *Shape đi cùng card nó bám (xem mép trên Desktop), cùng FadeIn `delay: '<'`; `type: 'none'` làm shape đứng yên khi card trượt → lệch.* (gate 10)
- **Section không animation khi cuộn tới:** selector trigger sai tên class → timeline chạy lúc tải. *`trigger-selectors.mjs`; khối xuống dòng ở Tablet/Mobile (xa trigger) có trigger riêng.* (gate 8)
- **FadeIn `clearProps` xoá luôn width inline của Swiper.** *Chỉ clear thuộc tính tween đã animate.*

## 8. Tương tác
- **Accordion:** click bất kỳ đâu trên item để mở; đang mở thì click câu trả lời (kể cả padding trên) không đóng, chỉ click câu hỏi mới đóng; mục `is-open="true"` → JS chuyển thành class `.active` rồi gỡ thuộc tính (CSS style theo thuộc tính nên giữ lại thì không đóng được, ACT run-006). *Kiểm bằng thứ hiển thị (chiều cao nội dung), không chỉ bằng class.*
- **Slider có 1 item.** *Ẩn hoặc bỏ nút điều hướng.*
- **Tự viết slider.** *Dùng Swiper có sẵn.*

## 9. Quy trình
- Làm tuần tự từng section, xong section nào audit section đó. Một section không được chạy quá lâu.
- **Thay mất tab Designer của anh khi đi đo** (ACT Tuition). *Không `navigate` tab Designer của anh; đo ở tab riêng (`tabs_create`).*
- Kiểm đang dùng MCP hay trình duyệt; anh cần thấy MCP Bridge App mở trong Webflow.
- Bug anh báo ở một chỗ → *quét và sửa cùng loại lỗi trên mọi trang mới, mọi breakpoint*, không chỉ chỗ trong ảnh.
- Tự cập nhật lõi/luật project/skill/check sau mỗi bài học; không nhắc tên dự án khác trong luật project.
- **Tab Designer ở nền → MCP Designer báo "Unable to connect"; tab đo ở nền → rAF dừng.** Hai tab không cùng ở mặt trước được. *Ghi style: `tabs_select` tab Designer (chưa nối lại thì mở lại link `?pageId=…&app=…`, chờ ~15s); đo: `tabs_select` tab đo. Đổi tab trước mỗi bước.*
- **Debug "hero kẹt" ~20 lệnh trước khi kiểm rAF** (ACT Certification: tab Designer tự quay lại mặt trước khi đang đo). *Mọi kết luận "kẹt" phải kèm rAF `ok`; `stuck-elements.js` giờ tự kiểm và trả `error`. Sau mỗi lần dùng Designer, `tabs_select` lại tab đo và tải lại trang.* (gate 9)
- **Lỗi animation "thỉnh thoảng" không tái hiện được** (ACT B2B: 1/2 lần tải lạnh không reveal) → thường do lần đo đó tab ở nền. *Tái hiện ít nhất 3 lần tải lạnh với tab ở mặt trước (cuộn từng bước và cuộn nhanh) trước khi sửa code; không tái hiện → ghi known-issues, không đoán sửa.* (gate 9)
- **Figma MCP chính thức hết lượt gọi (gói Starter).** *Đọc Figma bằng `figma.sh exec-js` (bridge); bridge báo "Unable to establish connection" lần đầu thì chạy lại.*
- **Style của variant component trên combo class** (vd variant `Heading` của `Text` ghi đè `display-xl` ở Mobile) không đọc/ghi được qua `get/set_variant_styles` (chỉ nhận class gốc). *Kiểm bằng CSS live (`:where(.w-variant-…)`). Không mở component để sửa (ACT `Text` có 1160 instance, trong component view chuỗi class của Class prop không hiện). Thêm combo `-mb` nối dài chuỗi (`.txt.heading.display-xl.display-xl-mb`, 4 class thắng 3 class của variant) rồi thêm vào Class prop của đúng instance (§5 "Cỡ Mobile của Heading").*
- **Tiêu đề mồ côi mà `max-width` không sửa được** (dòng trước dài hơn dòng cuối, ACT B2B IWU cả Desktop). *Nối cụm bằng nbsp trong chữ (§5).*
