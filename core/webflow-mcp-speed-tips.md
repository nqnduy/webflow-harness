# Webflow MCP: làm cho nhanh hơn và rẻ hơn

Ngày nghiên cứu: 2026-11-12. Phiên bản server theo guide: **Webflow MCP 2.2.0**.
Đây là tài liệu nghiên cứu, em không gọi tool ghi nào của Webflow và không đụng site nào.

**Cách đọc nhãn**
- **VERIFIED (docs)**: có trong docs chính thức của Webflow (developers.webflow.com, help.webflow.com, webflow.com/blog của Webflow).
- **VERIFIED (guide)**: có trong file guide `webflow_guide_tool` (em đọc hết 102.118 ký tự, chia 4 đoạn ~26k).
- **VERIFIED (schema)**: đọc từ mô tả/schema tool `mcp__webflow__*` đang nạp trong phiên này (chỉ đọc mô tả, không gọi).
- **VERIFIED (repo)**: có trong repo GitHub chính thức `webflow/webflow-skills` hoặc `Webflow-Examples/...`.
- **COMMUNITY**: bài của người dùng/agency, chưa kiểm chứng với Webflow.
- **UNVERIFIED**: suy luận của em hoặc kiến thức chung, chưa tìm được nguồn.

---

## 0. Tóm tắt: 8 mẹo xếp theo thời gian tiết kiệm được

| # | Mẹo | Tiết kiệm | Nhãn |
|---|-----|-----------|------|
| 1 | **Gom nhiều action vào 1 call.** Mọi tool `data_*` nhận mảng `actions[]` chạy tuần tự, schema không đặt `maxItems` (trừ `data_whtml_builder` tối đa **5**). Thay vì 1 call/1 element, gửi 20–50 action/call. | Lớn nhất: ít round-trip, ít token overhead (mỗi call bắt buộc kèm `session_id`, `agent_id`, `context`) | VERIFIED (schema) cho cấu trúc; con số 20–50 là kinh nghiệm, xem mục 1 |
| 2 | **Dựng cả section bằng 1 action builder** (`data_element_builder` với `children[]`, hoặc `data_whtml_builder` ≤5 section/call, hoặc `data_component_builder` với `slots`), không tạo từng element rồi set từng thứ. | Lớn | VERIFIED (schema, docs) |
| 3 | **Tạo class và gắn variable trong cùng 1 action**: `create_style.properties[]` có `variable_as_value`. Không tạo class rồi update từng property. | Lớn khi có hàng trăm class | VERIFIED (schema) |
| 4 | **Đọc nhỏ**: `include_properties` mặc định `false`, `get_all_elements` có `depth`, `query_elements`/`query_styles` có `limit` (tối đa 200) và `scope_*`. Tránh dump cả cây / cả style. Với một agency, 306/389 call lỗi vì kết quả quá lớn, không phải vì chậm. | Lớn (tiết kiệm token và tránh lỗi) | VERIFIED (schema) + COMMUNITY (số liệu) |
| 5 | **Đổi 1 variable thay vì sửa N style.** Style gắn variable thì đổi giá trị variable là cả site đổi theo. Dùng variable mode cho bản màu khác. | Lớn cho việc "đổi variable trên nhiều style" | VERIFIED (guide, docs) |
| 6 | **Làm headless, không chờ Bridge/snapshot.** Tool `data_*` không cần Bridge App. `element_snapshot_tool` là thứ chậm/hay lỗi (agency báo lỗi 17/30 lần). Kiểm tra bằng `query_elements`, snapshot chỉ vài lần cuối. | Trung bình đến lớn | VERIFIED (docs) + COMMUNITY (tỉ lệ lỗi) |
| 7 | **Chạy song song theo trang, 1 phiên "chủ" giữ style + variable.** Webflow nói MCP 2.0 cho phép build nhiều trang/site cùng lúc. Element thuộc từng trang, nhưng class/variable là toàn site nên dễ đụng nhau. | Trung bình (nhân với số phiên) | VERIFIED (docs) cho khả năng; phần rủi ro là suy luận |
| 8 | **Đừng gọi lại guide mỗi phiên; đừng giữ kết quả lớn trong context.** Guide ~100k ký tự (vượt ngưỡng 25k token của Claude Code). Lưu bản rút gọn vào project, `/clear` giữa các giai đoạn. | Trung bình (token) | VERIFIED (guide) cho kích thước; "bỏ guide" là UNVERIFIED, có rủi ro, xem mục 6 |

Không có nguồn nào hứa hẹn "MCP nhanh hơn X lần". Số liệu thời gian duy nhất em tìm được là của một agency (COMMUNITY): trung vị 3,0 giây/call, 90% xong trong 8,6 giây, style change có đuôi chậm (10% > 17,9 giây). Nghĩa là thời gian chủ yếu nằm ở số call, nên mẹo 1 là mẹo chính.

---

## 1. Tool nào nhận mảng action, giới hạn thật là gì

### 1.1 Cấu trúc chung (VERIFIED schema)

Tất cả tool `data_*` đã nạp (element, style, variable, element_settings, component_props, element_builder, component_builder, whtml_builder) có cùng khung:

```json
{
  "siteId": "…", "pageId": "…",
  "session_id": "ses_…",            // lấy từ lần gọi guide, dùng lại cho cả task
  "agent_id": "<model>|claude-code|k3n9x",   // chọn 1 lần, giữ nguyên cả task
  "context": "15–25 từ, ngôi thứ ba, giải thích vì sao gọi tool",
  "actions": [ { "label": "…", "<tên_action>": { … } }, … ]
}
```

- `actions`: "Executed sequentially. Each item must include label and exactly one action property." `minItems: 1`, **không có `maxItems`**.
- `siteId` và `pageId` là bắt buộc ở mọi tool này, kể cả `data_style_tool` và `data_variable_tool`. Với style/variable (toàn site), `pageId` chỉ cần là một trang hợp lệ.
- `session_id`, `agent_id`, `context` bắt buộc mỗi call. Đây là overhead cố định, một lý do nữa để gom call.

### 1.2 Giới hạn từng tool

| Tool | Gom được thế nào | Giới hạn nêu rõ | Nhãn |
|---|---|---|---|
| `data_element_tool` | `actions[]`: `set_text`, `set_style`, `set_link`, `set_attributes`, `set_image_asset`, `set_heading_level`, `move_element`, `remove_element`, `query_elements`, `get_all_elements`… Mỗi action 1 element. `query_elements.queries[]` nhiều truy vấn/call | Không nêu maxItems. `query_elements`: `limit` mặc định 50, tối đa 200 | VERIFIED (schema) |
| `data_style_tool` | `actions[]`: `create_style`, `update_style`, `rename_style`, `remove_style`, `query_styles`, `get_styles`, `set_style_variable_mode`… | Không nêu maxItems. `query_styles.limit` mặc định 50, tối đa 200 | VERIFIED (schema) |
| `data_variable_tool` | `actions[]`: `create_*_variable`, `update_*_variable`, `rename_variable`, `query_variables`… | Không nêu maxItems. `query_variables.limit` tối đa 200 | VERIFIED (schema) |
| `data_element_settings_tool` | `actions[]` và bên trong `set_settings.operations[]` (nhiều element, mỗi element nhiều setting, ghi nguyên tử) | Không nêu maxItems | VERIFIED (schema) |
| `data_component_props_tool` | `actions[]`; `create_prop.props[]`; `set_component_instance_prop_values.values[]` (nhiều prop cho 1 instance) | Không nêu maxItems | VERIFIED (schema) |
| `data_element_builder` | `actions[]`; mỗi action tạo 1 cây qua `element_schema.children[]` | Schema: "can nest to any depth". Changelog v1.2: bỏ giới hạn 3 cấp. **Nhưng skill `designer-tools` (mcp-version 2.0.1) vẫn ghi "max 3 levels per call"**. Mâu thuẫn, nên thử cây sâu 1 lần trước khi dựa vào | VERIFIED (schema, docs) cho "any depth"; mâu thuẫn ghi nhận |
| `data_component_builder` | `actions[]`; `component_schema.slots[].children[]` lồng nhau | Không nêu maxItems; `component_schema` chỉ có `name` + `slots`, **không set được prop lúc chèn** | VERIFIED (schema) |
| `data_whtml_builder` | `actions[]`, mỗi action 1 HTML **một root duy nhất** | **`maxItems: 5`** (docs: "Max 5 per call") | VERIFIED (schema, docs, guide) |
| `data_component_variants_tool` | Theo docs có `set_variant_styles` với `properties[]` | Docs không nêu maxItems (em chưa nạp schema tool này) | VERIFIED (docs), phần giới hạn: chưa kiểm |
| `data_scripts_tool` | Guide: `set_site_scripts` / `set_page_scripts` nhận cả mảng nhưng **thay thế toàn bộ**; `register_inline_script` tối đa 2000 ký tự | Guide nêu giới hạn 2000 ký tự cho inline script (skill custom-code nói 10.000, khác nhau, kiểm lại trước khi dựa) | VERIFIED (guide) |
| `designer_tool` | Không có mảng/batch; từng action một; cần Bridge | Docs: "No parameter accepts a batch or array" | VERIFIED (docs) |
| Tool khác trong guide | `bulk_update_pages_schema_markup` 1–25 trang; `bulk_update_pages_sitemap_status` ≤100; `compress_assets` 1–100 asset; `batch_delete_fonts` ≤100; CMS create/update item tối đa 100 item/request | Chỉ liên quan khi làm SEO/CMS/asset | VERIFIED (guide) |

**Không có** action kiểu "thay text hàng loạt theo truy vấn" hay "nhân bản element". Muốn sửa 431 text thì vẫn là 431 action `set_text`/`set_component_instance_prop_values`, nhưng gói được vào ~10–20 call.

**Cỡ lô nên dùng.** Docs không nói số tối đa an toàn. Ghi nhận được:
- Dự án này (ghi chú `text-replace-progress.md`): thay 431 paragraph, mỗi lô xoá cũ **≤ 25 action/call**, mọi verify "bad 0". Đây là bằng chứng thực địa trong chính dự án.
- Prompt "Variables Refactor" của Webflow: "Update 2-4 properties per call to avoid timeouts", đó là số property trên **một style**, không phải số action. VERIFIED (docs) nhưng là lời khuyên của prompt mẫu.
- Một agency báo ID bị "ảo" sau ~20 mục trong thao tác nhiều tham chiếu phức tạp, nên họ chia lô nhỏ (COMMUNITY).
- Rate limit Data API: 60 req/phút (Starter/Basic), 120 (CMS/eCommerce/Business), tính theo token, HTTP 429 + `Retry-After` (VERIFIED docs cho Data API; **chưa rõ** MCP có đếm mỗi action như 1 request không, UNVERIFIED).

Khuyến nghị: bắt đầu 25 action/call, nếu sạch lỗi tăng lên 40–50, nếu gặp timeout/429 giảm lại. (Con số này là kinh nghiệm, UNVERIFIED.)

### 1.3 Ví dụ hình dạng call (trích từ schema, không bịa tham số)

Gom `set_text` (trang cố định, nhiều element):
```json
{ "siteId": "…", "pageId": "…", "session_id": "ses_…", "agent_id": "…", "context": "…",
  "actions": [
    { "label": "t1", "set_text": { "id": {"component":"…","element":"…"}, "text": "…" } },
    { "label": "t2", "set_text": { "id": {"component":"…","element":"…"}, "text": "…" } }
  ] }
```
Lưu ý `id` phải là object `{component, element}` chép nguyên văn từ kết quả trước ("never a single string").

Chèn nhiều instance (mỗi action 1 instance), nhớ `return_component_info: true` để khỏi query lại ID:
```json
{ "actions": [
  { "label": "i1", "action_type": "insert_in_element",
    "parent_element_id": {"component":"…","element":"…"},
    "creation_position": "after",
    "component_schema": { "name": "Text" },
    "return_component_info": true }
] }
```

Set prop cho nhiều instance trong một call (tool `data_component_props_tool`):
```json
{ "actions": [
  { "label": "p1", "set_component_instance_prop_values": {
      "element_id": {"component":"…","element":"…"},
      "values": [
        { "prop_id": "…", "type": "string", "string_value": "…" },
        { "prop_id": "…", "type": "string", "string_value": "…" }
      ] } }
] }
```

---

## 2. Gắn variable và set nhiều property cùng lúc

### 2.1 Gắn variable ngay lúc tạo style (VERIFIED schema)

`create_style` và `update_style` có `properties[]` với `property_name` và **một trong** `property_value` **hoặc** `variable_as_value` (ID của variable; không dùng cả hai):

```json
{ "actions": [
  { "label": "c-base", "create_style": {
      "name": "text-body",
      "properties": [
        { "property_name": "color",       "variable_as_value": "<variable_id>" },
        { "property_name": "font-size",   "variable_as_value": "<variable_id>" },
        { "property_name": "line-height", "property_value": "1.5" }
      ] } },
  { "label": "c-combo", "create_style": {
      "name": "is-small",
      "parent_style_names": ["text-body"],
      "properties": [ { "property_name": "font-size", "variable_as_value": "<variable_id>" } ] } }
] }
```
- Guide: "Always use longhand property names". Ví dụ từ ghi chú dự án: `row-gap` từ chối Size variable, dùng `grid-row-gap` (VERIFIED nội bộ dự án, không thấy trong docs).
- Tạo **nhiều class/combo trong 1 call**: mỗi class một action `create_style`. Chạy tuần tự nên có thể để class cha trước, combo sau trong cùng mảng (em chưa thấy docs xác nhận thứ tự phụ thuộc trong cùng call, thử 1 lô nhỏ trước, UNVERIFIED).
- Breakpoint/pseudo: `update_style` nhận `breakpoint_id` (`main`, `medium`, `small`, `tiny`, `large`, `xl`, `xxl`) và `pseudo`, mặc định `main` + `noPseudo`. Muốn nhiều breakpoint thì mỗi breakpoint một action `update_style`, nhưng cùng 1 call.
- Variable lấy ID bằng `data_variable_tool > query_variables` (lọc theo `name`, `css_name`, `type`, `limit` ≤ 200) hoặc `get_variables` theo collection. Lấy một lần cho cả bảng token rồi lưu ra file/ghi nhớ, không hỏi lại từng class.
- Skill chính thức `figma-to-webflow` cũng yêu cầu "Bind Webflow variables with `variable_as_value`" và "create every class with `create_style` before using it in WHTML/element class lists. Webflow can silently drop class names that do not exist yet" (VERIFIED repo).

### 2.2 Cách tránh kiểu "một property một lần"

1. Gói tất cả property của một style vào **một** `properties[]`.
2. Gói nhiều style vào **một** `actions[]`.
3. Webflow gợi ý nhóm property liên quan (spacing, typography) và 2–4 property/call cho **lô cập nhật hàng loạt trên style có sẵn** (prompt Breakpoint Styles Updater / Variables Refactor; VERIFIED docs). Đây là lời khuyên tránh timeout, không phải giới hạn cứng. Với style **mới** nhiều property, cứ gửi cả bộ trong `create_style`; nếu timeout thì chia đôi.
4. Với site có hàng trăm style cần gắn variable: prompt Variables Refactor đề xuất **2 pha**: pha 1 qua MCP cho 10–20 style quan trọng, pha 2 **sinh script** (dùng `style.getProperties()` / `style.setProperties(updates, {breakpoint, pseudo})` của Designer API) chạy hàng loạt cho 100+ style còn lại. VERIFIED (docs). Script đó chạy trong Designer (Designer Extension), không đi qua MCP, nên không tốn token LLM cho từng style. Đây là cách nhanh nhất cho việc lặp lại quy mô lớn nhưng cần Designer mở.

### 2.3 Đổi variable cho nhiều style (VERIFIED schema, guide)

- Nếu style đã gắn variable: `update_color_variable` / `update_size_variable` / … với `variable_collection_id`, `variable_id`, `value`, tuỳ chọn `mode_id`. Giá trị: một trong `static_value`, `existing_variable_id` (alias), `custom_value` (CSS như `calc()`, `color-mix()`). Guide: "variables are linked to styles and function like CSS custom properties".
- Muốn thử bảng màu khác: `create_variable_mode` rồi `set_style_variable_mode` cho style cần (cũng nằm trong `actions[]`).
- Ví dụ thực tế (bài của Stefan Judis trên blog Webflow): agent "updated over 50 design tokens in one go" và tạo variable mode cho palette khác.
- Nếu style còn hard-code (chưa gắn variable): `query_styles` với `properties: [{name:"color", value:"#e1e1e1"}]` tìm style chứa giá trị đó, rồi một `data_style_tool` call với nhiều `update_style` có `variable_as_value`.

---

## 3. Đọc rẻ hơn

Tất cả VERIFIED (schema) trừ khi ghi khác.

| Cần | Cách rẻ | Tránh |
|---|---|---|
| Cấu trúc trang | `get_all_elements` với `depth` (0 = chỉ root, N cấp, -1 = cả cây mặc định), hoặc `scope_component_id` để chỉ lấy cây một component | Gọi không `depth` trên trang lớn |
| Tìm element | `query_elements.queries[]`: `element_filter` (`type`, `text`, `style`, `tag`, `attribute_name/value`), `component_filter`, `scope_element_id` (chỉ con cháu của 1 section), `children_depth` (mặc định 0), `limit` (mặc định 50, tối đa 200), `return_parent` | Quét cả trang rồi lọc bằng mắt |
| Nhiều truy vấn cùng lúc | `queries[]` có nhiều mục, hoặc nhiều action `query_elements` trong `actions[]` | Một truy vấn một call |
| Style | `get_styles`/`query_styles`: `include_properties` mặc định **false** (chỉ tên/ID). `include_breakpoints` bỏ trống = chỉ main ("data intensive" nếu thêm). Lọc `name_path`, `properties[{name,value}]`, `style_id`. Docs Webflow: "fetch minimally first (include_properties=false), then expand per style" | `get_styles query:"all"` kèm `include_properties:true` + mọi breakpoint (guide cảnh báo "may return a lot of data") |
| Variable | `query_variables` (lọc `name`, `css_name`, `type`, `variable_collection_id`, `limit`) hoặc `get_variables` có `filter_variables_by_ids`; `include_all_modes` chỉ khi cần | Lấy mọi mode mọi lần |
| Component | `get_all_components` với `options` (props/instance count/variants), `query_components` theo từ khoá | Lấy hết props+variants của mọi component |
| CMS | Lọc bằng `request.filter`, giới hạn `limit`; CMS item kèm cả thân bài rất to | `list_collection_items` không lọc |
| Phân trang | Nhiều tool: `limit` 1–100 + `offset`; MCP danh sách thành viên dùng cursor `nextCursor` (null mới là hết) | Giả định trang đầy là còn nữa |
| Guide | `webflow_guide_tool` trả ~100k ký tự. COMMUNITY: nó vượt ngưỡng của Claude Code 58 lần/ 4.154 call | Gọi ở đầu mỗi phiên/ subagent |

Số liệu COMMUNITY (webyansh.com, 4.154 call, 23/7–4/11/2026): 389 call lỗi (9,4%), trong đó 306 là "kết quả quá lớn", chỉ 31 lỗi phía Webflow. Họ nói Claude Code cảnh báo trên 10.000 token và lưu ra file khi trên 25.000 token hoặc 50.000 ký tự. Em chưa kiểm chứng ngưỡng này từ docs Claude Code trong phiên này (UNVERIFIED), nhưng hướng xử lý đúng dù ngưỡng chính xác là bao nhiêu: giữ kết quả nhỏ.

---

## 4. Bridge App: cần khi nào

**Kết luận (VERIFIED docs, blog MCP 2.0, FAQ, how-it-works):** Banner của anh đúng. Từ MCP 2.0 (ra mắt 21/7/2026) "the bridge app has been eliminated for most use cases". Phần lớn thao tác (element, style, variable, component, page, CMS, asset, font, script) chạy qua **Data API, không cần Designer mở**. Với dự án này, mọi việc đang làm (replace text, tạo class, bind variable, audit style) đều **không cần Bridge**.

**Vẫn cần Bridge + Designer mở và tab đang hiện** (docs overview/FAQ/designer-tools):
- `element_snapshot_tool` (ảnh chụp element)
- `asset_tool > upload_image_by_url`
- `designer_tool`: đọc/đổi selection, trang hiện tại, mode, branch, canvas, breakpoints; `create_page_folder`; `open_component_view`; `open_canvas`
- FAQ: tab Designer ở nền bị trình duyệt cho ngủ → timeout/ngắt; Chrome thêm webflow.com vào "Always keep these sites active", hoặc ghim tab.

**Có làm nhanh hay chậm không?** Docs không nêu số. Điều rút ra:
- Không cần Bridge nghĩa là bớt một điểm hỏng (tab ngủ, ngắt kết nối). Blog MCP 2.0 nói điều này "making it possible to build across multiple pages or sites simultaneously".
- Cái chậm/hay lỗi là các tool phụ thuộc Bridge: agency COMMUNITY báo snapshot lỗi 17/30 lần (56,7%) với "Element snapshot failed with status: false". Ghi chú dự án này cũng ghi snapshot lỗi khi Designer/Bridge không mở. Không có bằng chứng Bridge đang mở làm các tool `data_*` chậm đi.
- Skill `designer-tools` của Webflow mặc định chụp snapshot trước và sau mỗi thay đổi và đòi xác nhận từng bước. Đó là thứ làm chậm vòng lặp, không phải Bridge. Skill `figma-to-webflow` ghi rõ chế độ "headless first (faster, structural checks only until bridge needed)".

**Khuyến nghị:** đóng Bridge/không dùng snapshot trong vòng lặp hàng loạt; verify bằng `query_elements` (đếm, kiểm Content/Class). Chụp snapshot vài lần ở cuối nếu muốn xem mắt.

---

## 5. Xuất/nhập, nhân bản section, trang, component

| Cách | Mô tả | Nhãn |
|---|---|---|
| **HTML → element** (`data_whtml_builder`) | Chèn HTML (+ CSS) làm element thật. 1 root/action, ≤ 5 action/call, không `<style>`, không `@keyframes`, chỉ media query của 4 breakpoint Webflow. HTML cấu trúc thành **Box**. Skill chính thức nói: **dùng nó cho cấu trúc/ text/ class có sẵn, không dùng tham số `css`** (style rơi vào "Custom properties", không phải điều khiển native); tạo class bằng `create_style` **trước** | VERIFIED (docs, guide, repo) |
| **Cây element bằng JSON** (`data_element_builder`) | `element_schema` + `children[]`, kèm `set_style`, `set_text`, `set_link`, `set_image_asset`, `settings` trong từng node. Phù hợp khi đã sinh sẵn spec từ design | VERIFIED (schema) |
| **Nhân bản trang** | `data_pages_tool > create_page` có `duplicateOf` (copy trang cùng site) | VERIFIED (guide) |
| **Nhân bản component / variant** | `data_component_tool > duplicate_component` (`source_component_id`, `name`); `data_component_variants_tool > duplicate_variant` | VERIFIED (guide) |
| **Biến element thành component** | `transform_element_to_component` (`id`, `name`; `replace:false` để giữ nguyên bản gốc). Chèn lại bằng `insert_component_instance` hoặc `data_component_builder` (có `slots`) | VERIFIED (guide, docs) |
| **Gỡ liên kết instance** | `unlink_component_instance` đổi instance về element thường (không áp dụng cho library/code component) | VERIFIED (guide) |
| **Di chuyển element** | `move_element` giữ binding và style | VERIFIED (guide) |
| **Figma → Webflow** | Skill chính thức `webflow-mcp:figma-to-webflow` (dùng cả Figma MCP và Webflow MCP): đọc Figma (`get_metadata`, `get_design_context`, `get_variable_defs`), tạo variable/class trước, rồi `data_whtml_builder` mỗi action 1 section root, "build in section-sized batches". Có các "gate" bắt buộc (class phải tồn tại trước, bind variable bằng `variable_as_value`, navbar native không tạo được qua API) | VERIFIED (repo) |
| **Copy/paste clipboard (`@webflow/XscpData`)** | Cộng đồng có công cụ chuyển HTML thành JSON clipboard để dán vào Designer bằng tay (ví dụ converter bên thứ ba, CopyKit). **Không phải tính năng của MCP**, cần người dán ở Designer | COMMUNITY |
| **Nhân bản giữa site / Library** | Guide chỉ nhắc component từ "installed library" có thể không hiện trong `get_all_components` cho đến khi có instance trên trang. Em không tìm được tool MCP để copy section/component sang site khác | UNVERIFIED / **không tìm thấy** |

Không có tool "export section ra JSON rồi import" trong danh sách tool đã đọc. Muốn tái dùng giữa nhiều trang: biến section thành **component**, rồi chèn instance (rẻ nhất: 1 action/ instance, props set sau).

---

## 6. Mẹo phía agent (Claude Code)

1. **Gom call** (mục 1). Với việc 431 text: một vòng/ lô ~25: (a) `query_elements` lấy ID một lần (nhiều truy vấn `scope_element_id` theo từng section trong 1 call; trần 200 kết quả/truy vấn), (b) `data_component_builder` chèn N instance với `creation_position: "after"` và `return_component_info: true`, (c) `data_component_props_tool` set toàn bộ prop, (d) `data_element_tool` `remove_element` cho N cái cũ. Dự án này đã làm đúng kiểu đó (insert → set props → verify → delete ≤25/call).
2. **Verify rẻ**: dùng `query_elements` đếm/lọc (`element_filter.type`, `style`) thay vì `get_all_elements`; snapshot chỉ vài lần.
3. **Song song theo trang**:
   - Webflow nói rõ 2.0 cho phép build nhiều trang/site cùng lúc (VERIFIED docs, blog).
   - Mọi call element gắn với `pageId` (VERIFIED schema) nên hai phiên làm hai trang khác nhau không ghi đè element của nhau.
   - **Rủi ro** (suy luận, UNVERIFIED): style, variable, component là toàn site. Hai phiên cùng tạo class trùng tên, hoặc cùng sửa component, sẽ đè nhau. Guide cũng nói "Style names are global at the site level". Cách chia: một phiên "chủ" tạo/sửa style, variable, component **trước**; các phiên khác chỉ ghi element trên trang riêng và **chỉ dùng** class/variable đã có.
   - Schema yêu cầu `agent_id` riêng cho từng agent/subagent ("never inherited", "a subagent you spawn generates a new one") và cùng `session_id` cho cùng task. Làm đúng để server phân biệt được các agent.
   - Rate limit theo token: các phiên song song dùng chung hạn mức 60/120 req/phút nếu MCP đếm theo Data API (UNVERIFIED).
   - Enterprise có page branch (cần plan Enterprise, guide nói phải kiểm tra bằng `list_branches` trước, không có thì 403 `not_enterprise_plan_site`). Webflow Help khuyên chạy việc đầu tiên trên nhánh riêng. Không dùng được nếu không phải Enterprise.
4. **Subagent cho việc cơ học** (UNVERIFIED, kinh nghiệm chung): giao từng lô cố định (ví dụ "set 25 text") cho subagent giúp context chính không phình do kết quả tool. Mỗi subagent phải có `agent_id` riêng và nhận `session_id` của task.
5. **Cấu trúc prompt** (VERIFIED repo/blog): đưa file ngữ cảnh gọn vào project (`style-guide.md` chỉ token, `framework-principles.md` quy tắc đặt tên) như repo mẫu `Webflow-Examples/webflow-agentic-starter-claude-code-mcp`; yêu cầu agent "đọc cấu trúc site đầu phiên, đề xuất kế hoạch trước khi sửa" (blog stan.vision, COMMUNITY); ghi rõ breakpoint khi sửa (agent từng áp fix mobile lên desktop, COMMUNITY).
6. **Model/effort** (UNVERIFIED, không có nguồn nào bàn): lập kế hoạch/ thiết kế dùng model mạnh; lô thao tác cơ học lặp lại có thể dùng model nhẹ hơn, effort thấp, vì spec đã rõ. Cần thử trên một lô nhỏ và so kết quả verify.
7. **Cache / token**:
   - Repo mẫu khuyên `/clear` khi chuyển task, sau các kết quả MCP lớn đã xong, hoặc sau lần thử hỏng; không `/clear` giữa task đang chạy (VERIFIED repo).
   - Tránh gọi lại guide: guide ~100k ký tự mỗi lần (VERIFIED: file 102.118 ký tự). Server dặn "Call webflow_guide_tool once… Only call it once per session" (VERIFIED, MCP instructions). Nghĩa là **một lần mỗi phiên là đủ**; subagent và phiên mới không nên gọi lại nếu đã có tóm tắt. Cách làm: sau lần đầu, lưu vào project một bản rút gọn (quy tắc `variable_as_value`, tên action, giới hạn, mẹo lỗi) và đưa cho các phiên sau. Rủi ro: `session_id` phát hành ở lần gọi guide đầu ("first-call issuance"). Schema cho phép gửi `start` ở lần gọi đầu và server sẽ phát `ses_…`; nên **bỏ guide có thể được**, nhưng em chưa thử nên là UNVERIFIED.
   - Kết quả to nhất thường là CMS, guide, element tool (COMMUNITY: 127, 58, 55 lần vượt ngưỡng).
8. **Script cho thao tác thuần cơ học trên dữ liệu lớn** (COMMUNITY): agency báo quét 895 asset bằng script Data API chỉ 10 call/ 30,8 giây rồi để agent xử lý danh sách ngắn. Với style/element, tương đương là Designer script như mục 2.2.

---

## 7. Skill/plugin Webflow cho Claude Code

**Có gì (VERIFIED docs + repo):** repo chính thức `webflow/webflow-skills` là **một plugin** `webflow-skills`; docs liệt kê 22 skill trong 5 nhóm (CMS; sức khoẻ site; publish & code; Code Components; CLI) và repo thực tế có nhiều thư mục skill hơn (ví dụ `designer-tools`, `figma-to-webflow`, `interactions`, `flowkit-naming`, `site-audit`, `component-audit`, `safe-publish`, `bulk-cms-update`, `custom-code-management`, `wfu-mcp-getting-started`…). Docs liệt kê tên "Webflow MCP: designer-tools / interactions / figma-to-webflow / flowkit-naming".

**Cài đặt (Claude Code):**
```bash
claude plugin marketplace add webflow/webflow-skills
claude plugin install webflow-skills@webflow-skills
```
Khởi động lại Claude Code. Cập nhật: `claude plugin marketplace update` rồi `claude plugin update webflow-skills@webflow-skills`. Cài nhanh cho agent bất kỳ: `npx skills add webflow/webflow-skills`. Yêu cầu: đã cài Webflow MCP server.

**Chúng có làm nhanh hơn không?** Trang skills nói rõ **không có số liệu tốc độ hay token nào**. Em đọc `designer-tools` và `figma-to-webflow` (VERIFIED repo):
- `designer-tools` (khai báo `mcp-version: 2.0.1`, server hiện là 2.2.0): bắt buộc gọi guide đầu tiên, **snapshot trước/sau mỗi thay đổi**, **xin xác nhận trước mỗi ghi** ("Never silently mutate"), nói builder "max 3 levels per call". Phù hợp để an toàn, **ngược hướng** với mục tiêu tốc độ. Không nên bật cho các vòng lặp hàng loạt.
- `figma-to-webflow`: có quy trình tốt (variable trước, class trước, `variable_as_value`, section-sized batch, kiểm tra bằng `query_elements`). Hữu ích nếu dự án có design Figma; không cần nếu dựng từ spec riêng.
- Repo mẫu Webflow-Examples cho phép bật/tắt từng skill (cột `Use` true/false trong CLAUDE.md) và nói tắt skill thì không bị liệt kê (đỡ token).
- Mỗi skill cài vào thêm mô tả vào context (UNVERIFIED về mức độ).

**Khuyến nghị:** không cài cả bộ để "nhanh hơn". Nếu cần: `figma-to-webflow` cho việc dựng từ Figma, `flowkit-naming` nếu dùng FlowKit, `site-audit`/`component-audit` cho audit. Với việc hàng loạt lặp lại của dự án, viết **một skill riêng của dự án** (ngắn, gói quy tắc batch ở mục 1–3) hiệu quả hơn skill chung.

Có bên thứ ba (ví dụ "224 Industries", các gói `claude-code-plugins-plus-skills`): em không đánh giá được chất lượng, COMMUNITY.

---

## 8. Bẫy hay mất thời gian

| Bẫy | Chi tiết | Nhãn |
|---|---|---|
| ID element | Luôn là object `{component, element}` (có thể thêm `prop`), "copy verbatim… do not invent or shorten". Dùng sai thì lỗi. Agency báo ID "ảo" khi lô lớn phức tạp | VERIFIED (schema); COMMUNITY (ảo ID) |
| `set_style` thay toàn bộ | "removes all existing styles and applies only style_names" (combo class phải truyền đủ chuỗi) | VERIFIED (schema, guide) |
| Class chưa tồn tại | Webflow có thể **lặng lẽ bỏ** tên class chưa tạo; tạo class trước khi dùng trong builder/WHTML | VERIFIED (repo) |
| `css` của WHTML | Style rơi vào custom properties; dùng `data_style_tool` | VERIFIED (repo) |
| Xoá | `remove_element` ghi "DANGEROUS… cannot be undone via the tool"; `unregister_component` huỷ mọi instance; `remove_style`/`delete_variable` báo lỗi nếu đang dùng (changelog v1.2) | VERIFIED (guide, docs) |
| Xoá bị chặn | Em **không tìm được nguồn** nào về "permission classifier chặn delete". Hai khả năng: (a) hộp thoại/quyền của Claude Code cho tool đánh dấu nguy hiểm, (b) Webflow elicitation (guide nói vài tool "asks the user to confirm when the client supports elicitation"). Cách giảm: gom xoá vào lô lớn một lần xin phép; đặt quy tắc cho phép trong `.claude/settings.local.json` (repo mẫu dùng wildcard cho tool Webflow; không commit file đó) | UNVERIFIED (nguyên nhân); VERIFIED (repo) cho cách cấp quyền |
| Giới hạn instance props / class | Em không tìm thấy giới hạn số prop/instance/class trong docs hay guide | **Không tìm thấy** |
| Bridge/tab | Tab Designer ở nền → timeout; snapshot hay lỗi | VERIFIED (docs); COMMUNITY (tỉ lệ) |
| Rate limit | Data API 60/120 req/phút theo token, `Retry-After` thường 60s; publish 1 lần/phút. Với MCP chưa rõ | VERIFIED (docs) cho Data API |
| Kết quả quá lớn | Nguyên nhân lỗi số 1 (306/389) | COMMUNITY |
| Phiên bản skill cũ | Tool đổi tên (vd `set_id` → `set_dom_id`, `element_builder` → `data_element_builder`); skill/prompt cũ có thể sai | VERIFIED (docs) |
| Interactions (IX3) | Tạo được bằng `data_interactions_tool`, nhưng "a successful write is not proof the animation runs", phải xem Preview | VERIFIED (guide) |
| Ghi chú dự án | MCP không xoá được collection/mode biến thừa; `row-gap` từ chối Size variable (dùng `grid-row-gap`) | Từ ghi chú nội bộ dự án |

---

## 9. Bảng: việc lặp lại của dự án → cách làm nhanh hơn

| Việc lặp lại | Cách làm chậm hiện tại | Cách nhanh hơn | Nhãn |
|---|---|---|---|
| **Thay hàng trăm text bằng instance component** | 1 call/element, ~1.500 token/element | (1) 1 call `query_elements` lấy ID theo từng section (≤200/truy vấn). (2) `data_component_builder`: ~25 action/call, `creation_position:"after"`, `return_component_info:true`. (3) `data_component_props_tool`: 25 `set_component_instance_prop_values` (mọi prop trong 1 `values[]`). (4) `remove_element` ×25 cho nguyên bản. (5) Verify bằng 1 `query_elements` đếm Paragraph còn lại. Không snapshot. Nếu spec đã có, cân nhắc dựng lại cả section bằng `data_element_builder` + `children[]` thay vì thay từng cái | VERIFIED (schema); số lô 25 từ thực địa dự án |
| **Tạo nhiều class/combo kèm bind variable** | Tạo class, rồi update từng property, rồi bind | 1 `create_style` mỗi class với `properties[]` có `variable_as_value`; 20–40 action/call; combo dùng `parent_style_names`. Lấy variable ID một lần bằng `query_variables` | VERIFIED (schema) |
| **Audit style không dùng** | `get_styles` đầy đủ 450 style | (1) `get_styles` với `include_properties:false`, chỉ lấy tên. (2) Với mỗi trang và mỗi component (`scope_component_id`), `query_elements` `element_filter.style` + `limit:1`, **nhiều truy vấn/call**; style không xuất hiện ở đâu là ứng viên. (3) Với nhóm ứng viên: duyệt tay rồi `remove_style` hàng loạt; Webflow ghi `remove_style` lỗi nếu style đang dùng nên là lưới an toàn thứ hai. Làm ngoài MCP: script Designer/ Data API cho 450 style | (1) và `remove_style` VERIFIED; cách duyệt (2) là suy luận, UNVERIFIED. Chưa có tool "style chưa dùng" trong docs |
| **Dựng một section từ design** | Tạo từng element + style từng cái | Chuẩn bị token (variable) và class trước bằng 1–2 call; sau đó 1 action `data_element_builder` (`element_schema` + `children[]` + `set_style`/`set_text`) hoặc `data_whtml_builder` (≤5 section/call). Nếu từ Figma: skill `figma-to-webflow`. Verify bằng `query_elements`, snapshot cuối | VERIFIED (schema, docs, repo) |
| **Đổi một variable trên nhiều style** | Sửa từng style | Style đã gắn variable → 1 `update_*_variable` là xong. Style hard-code → `query_styles` lọc theo giá trị → 1 call nhiều `update_style` có `variable_as_value`. Muốn thử bảng màu → `create_variable_mode` + `set_style_variable_mode` | VERIFIED (schema, guide, blog Webflow) |
| **Kiểm tra sau mỗi lô** | Snapshot / dump cây | `query_elements` đếm/lọc với `limit` | VERIFIED (schema) |
| **Chạy nhiều trang cùng lúc** | Một phiên tuần tự | Một phiên chủ giữ style/variable/component; các phiên khác mỗi phiên 1 trang, `agent_id` riêng | VERIFIED (docs) cho khả năng; phân vai là khuyến nghị |

---

## 10. Không tìm thấy / chưa kiểm chứng

- **Giới hạn số action tối đa mỗi call** của `data_element_tool`, `data_style_tool`, `data_variable_tool`, builder: schema không đặt trần; docs không nêu. 25 là số dự án đã chạy sạch; trần thật có thể do timeout hoặc kích thước phản hồi.
- **Rate limit riêng cho MCP** và việc mỗi action trong mảng có tính là một request không.
- **Giới hạn số prop, instance, class** mỗi component/trang.
- **Nguyên nhân chặn xoá** ("permission classifier") và cách chính thức để cấp quyền.
- **Công cụ copy section sang site khác** / export-import qua MCP.
- **Tool tìm style chưa dùng** (không có).
- Chưa tìm thấy thread cộng đồng Webflow nói cụ thể về batch hoặc tốc độ MCP (kết quả tìm toàn chung chung; forum cũ `discourse.webflow.com` chuyển hướng sang `community.webflow.com`, em không đọc được thread timeout).
- Chưa tìm được video/bài của người dùng Claude Code, Cursor, Codex với con số tốc độ riêng ngoài bài webyansh (COMMUNITY). Blog `thecssagency`, `appsrow`, `asyntai`, `flowninja` chỉ chung chung, em không dùng làm bằng chứng.
- Docs Claude Code về ngưỡng 10.000/25.000 token của kết quả tool (mục 3) em chưa fetch.
- Hai trang changelog mà brief nhắc ("MCP v2.1", "Claude Code support and Webflow Skills" 13/1/2026): trang 2026/1/13 trả 404 ở đường dẫn em thử; nội dung qua kết quả tìm kiếm và trang Skills. MCP v2.1 (21/9/2026) chỉ thêm tool/action (interactions GSAP, Cloud, Campaigns), không đổi tên.
- Khác biệt "max 3 levels" (skill) so với "any depth" (schema, changelog v1.2): chưa thử thực tế.

---

## 11. Nguồn

Chính thức (Webflow):
- [MCP overview](https://developers.webflow.com/mcp/reference/overview.md), [Getting started](https://developers.webflow.com/mcp/reference/getting-started.md), [How it works](https://developers.webflow.com/mcp/reference/how-it-works.md)
- [FAQs và troubleshooting](https://developers.webflow.com/mcp/faqs.md)
- [Claude Code install](https://developers.webflow.com/mcp/installing/claude-code.md), [Beta server](https://developers.webflow.com/mcp/installing/beta.md)
- [Data tools](https://developers.webflow.com/mcp/tools/data-tools.md), [Designer tools](https://developers.webflow.com/mcp/tools/designer-tools.md), [Utility tools](https://developers.webflow.com/mcp/tools/utility-tools.md)
- [Skills](https://developers.webflow.com/mcp/reference/skills.md), [Skill migration](https://developers.webflow.com/mcp/skills/skill-migration.md)
- Prompt mẫu: [Variables Refactor](https://developers.webflow.com/mcp/prompts/variables-refactor.md), [Breakpoint Styles Updater](https://developers.webflow.com/mcp/prompts/breakpoint-styles-updater.md)
- Changelog: [MCP v1.2](https://developers.webflow.com/home/changelog/2026/4/1), [MCP v2.0.1](https://developers.webflow.com/home/changelog/2026/7/21.md), [MCP v2.1](https://developers.webflow.com/home/changelog/2026/9/21)
- [Introducing MCP 2.0](https://webflow.com/updates/introducing-mcp-2-0), [MCP 2.0 features (Stefan Judis)](https://webflow.com/blog/mcp-2-features)
- [Webflow MCP server overview (Help Center)](https://help.webflow.com/hc/en-us/articles/52536562285203-Webflow-MCP-server-overview) (đọc qua kết quả tìm kiếm)
- [Data API rate limits](https://developers.webflow.com/data/reference/rate-limits.md)
- Repo: [webflow/webflow-skills](https://github.com/webflow/webflow-skills) (đã đọc `designer-tools/SKILL.md`, `figma-to-webflow/SKILL.md`), [Webflow-Examples/webflow-agentic-starter-claude-code-mcp](https://github.com/Webflow-Examples/webflow-agentic-starter-claude-code-mcp)
- File cục bộ: guide `webflow_guide_tool` (102.118 ký tự, đọc hết) và schema tool `mcp__webflow__data_element_tool`, `data_style_tool`, `data_variable_tool`, `data_whtml_builder`, `data_element_builder`, `data_component_builder`, `data_component_props_tool`, `data_element_settings_tool`.
- Ghi chú dự án: `text-replace-progress.md`, `act-bp-handover.md`, `webflow-design-system-handover.md` (thư mục ghi chú chung).

Cộng đồng / bên thứ ba (COMMUNITY):
- [Webflow MCP for marketing teams: what 4,154 calls taught us (webyansh)](https://webyansh.com/post/webflow-mcp)
- [Webflow MCP: what it is, and how we actually build with it (stan.vision)](https://www.stan.vision/journal/webflow-mcp)
- [Flowninja: What is the Webflow MCP server](https://www.flowninja.com/blog/what-is-webflow-mcp)
- [Converter HTML sang Webflow clipboard](https://html-to-webflow-converter.pages.dev/docs), [CopyKit](https://cdn.jsdelivr.net/npm/@reform-digital/copy-flow@1.2.1/README.md)
