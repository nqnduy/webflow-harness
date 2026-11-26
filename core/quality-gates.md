# Quality gates: kiểm bắt buộc trước khi báo "xong"

Luật chỉ viết mà không có bước kiểm thì sẽ bị bỏ qua (run-009 của ACT). Mỗi gate có lệnh chạy được; chưa qua gate thì chưa báo xong. Không pass được thì nói rõ gate nào, vì sao, và đó có phải ngoại lệ anh đã duyệt không.

Đường dẫn: `$H` = `~/skills/webflow-harness`. Trong project, `.harness/checks` là symlink tới `$H/checks`, nên dev server phục vụ được: `http://localhost:3000/.harness/checks/<file>`.

| # | Gate | Khi nào | Lệnh | Đạt khi |
|---|---|---|---|---|
| 1 | Đồng bộ Designer | Trước khi ghi class/element qua MCP | `designer_tool get_current_page` = trang đang sửa; khác → `switch_page` | Canvas khớp trang live sau khi ghi |
| 2 | Đo Figma vs Webflow | Sau khi dựng/sửa section | skill `webflow-section-build` §6 (`canvas-measure.js`) | Lệch ≤ 4px hoặc có lý do bù trừ (§9) |
| 3 | Text component | Sau khi publish trang có chữ mới | `audit(new DOMParser().parseFromString(await (await fetch('/<slug>')).text(),'text/html'))` từ `text-component.js` | `[]` hoặc chỉ ngoại lệ trong `allow` |
| 4 | Ngắt dòng | Sau khi đổi chữ/width/breakpoint | `orphan-lines.js` ở 1920/834/393, cả `.heading` và `.txt` | Không chữ mồ côi, hoặc đã báo anh chỗ không sửa được |
| 5 | Khối dính nhau | Sau mỗi đợt Tablet/Mobile | `stack-gaps.js` trong iframe 834/393 | Không cặp nào gap < 8px ngoài chồng có chủ ý |
| 6 | Tràn section | Sau mỗi đợt responsive | `section-audit.js` ở 1920/834/393 | Không tràn ngang, không lấn section sau |
| 7 | Screenshot | Trước khi báo xong responsive | Chụp mọi section đã sửa ở 834 và 393 (chờ animation xong; Lenis làm ảnh trễ → chờ thêm rồi chụp lại) | Nhìn bằng mắt không lệch, không chật, không bị cắt |
| 8 | Trigger animation | Sau khi sửa `src/pages/*.js` hoặc đổi class | `node $H/checks/trigger-selectors.mjs` (chạy ở root project) | Mọi trang `ok` |
| 9 | Kẹt animation | Sau khi sửa animation | Trên `<slug>?dev`, cuộn hết trang, chờ, `const {run}=await import('http://localhost:3000/.harness/checks/stuck-elements.js?'+Date.now()); run()` | `stuck: []` (chạy lại khi animation mở trang chưa xong) |
| 10 | Thứ tự animation | Khi thêm/đổi tween | Đọc code + đo transform/opacity theo thời gian | Mọi phần tử chạy theo thứ tự DOM; shape đi cùng card nó bám, cùng FadeIn `delay: '<'` |
| 11 | Publish + live | Cuối mọi task Webflow | `data_sites_tool publish_site`, chờ ~10s, đo lại trên URL live của project (luật project P0) | Số đo trên live khớp |
| 12 | Không phá breakpoint khác | Mọi lần ghi `medium` hoặc `small` | Đo lại 2 breakpoint còn lại | Desktop/Mobile giữ nguyên giá trị cũ |

## Báo cáo

Ghi theo dạng: gate nào đã chạy, kết quả (số), gate nào chưa chạy được và vì sao. Không viết "đã kiểm" khi chưa chạy lệnh.
