# Cài đặt và kết nối webflow-harness

Dùng khi: cài trên máy mới, bàn giao cho người khác, hoặc nối harness vào một project Webflow mới. Làm theo thứ tự; cuối mỗi phần có cách kiểm.

Kiểm nhanh mọi thứ bất cứ lúc nào:
```bash
~/skills/webflow-harness/install.sh --doctor <project-dir>
```

---

## 1. Cần có trên máy

| Thứ | Để làm gì | Kiểm |
|---|---|---|
| Claude Code (app desktop, tab Code; hoặc CLI) | chạy agent, skill, MCP | `claude --version` |
| Git + quyền đọc repo harness | lấy repo | `git --version` |
| Node ≥ 22 (khuyên dùng nvm) | Vite dev server, `figma-agent` | `node -v` |
| Python 3 | script xuất/upload ảnh (tự tạo venv Pillow ở `~/.cache/act-pil` lần đầu) | `python3 --version` |
| curl | upload ảnh lên Webflow | `curl --version` |
| Figma Desktop | plugin bridge đọc file Figma đang mở | mở được file Figma của project |
| Quyền Webflow (Designer + publish) trên site | dựng/sửa/publish | mở được Designer của site |
| Netlify (hoặc host JS tương tự) | phục vụ bundle JS production | site Netlify của project |

---

## 2. Lấy repo về đúng chỗ

Repo **phải** nằm ở `~/skills/webflow-harness`: `CLAUDE.md` của mọi project nạp luật bằng `@~/skills/webflow-harness/core/...`.

```bash
mkdir -p ~/skills
git clone https://github.com/nqnduy/webflow-harness.git ~/skills/webflow-harness
~/skills/webflow-harness/install.sh
```

- `install.sh` (không tham số) symlink 4 skill (`webflow-page-intake`, `webflow-section-build`, `review-layout`, `fix-bug`) vào `~/.claude/skills`. Dùng nhiều profile Claude (`CLAUDE_CONFIG_DIR`) thì chạy lại với biến đó cho từng profile: `CLAUDE_CONFIG_DIR=~/.claude-profiles/work ~/skills/webflow-harness/install.sh`.
- Cập nhật về sau: `git -C ~/skills/webflow-harness pull` (skill là symlink nên tự nhận bản mới).
- Chủ repo push qua SSH alias riêng (`git@github-personal:nqnduy/webflow-harness.git`); người khác clone HTTPS ở trên là đủ, cần quyền repo nếu repo private.

**Kiểm:** `install.sh --doctor` → các dòng "repo ở ~/skills/webflow-harness", "skill …" đều ✓. Mở Claude Code, gõ `/` thấy 4 skill trên.

---

## 3. Kết nối công cụ

### 3.1 Webflow MCP (bắt buộc)

Hai cách, dùng một là đủ:

| Cách | Cài | Đăng nhập |
|---|---|---|
| **Connector Webflow của claude.ai** (khuyên dùng) | claude.ai → Settings → Connectors → Webflow → Connect | OAuth trên trang Webflow, chọn workspace có site |
| MCP server trong Claude Code | `claude mcp add --transport http webflow https://mcp.webflow.com/mcp` | trong session gõ `/mcp` → `webflow` → Authenticate |

- Cấp quyền cho **đúng workspace** chứa site. Tool `data_*` (style, element, CMS, publish) chạy qua API, không cần mở Designer.
- Gọi lần đầu: `webflow_guide_tool` (không tham số) → rồi theo category cần dùng.
- **Kiểm:** nhờ agent "list sites" → thấy site của project.

### 3.2 Webflow Designer + MCP Bridge App

Cần cho: `designer_tool` (đổi trang, chọn phần tử, vào component), đặt Grid child, sửa trong Designer.

1. Mở Designer kèm app bridge: `https://<site>.design.webflow.com/?pageId=<pageId>&app=<appId>` (ID của project ghi ở luật project, mục P0).
2. Trong app desktop: mở bằng trình duyệt tích hợp (browser pane) để agent điều khiển được; tab Designer phải **ở mặt trước** khi gọi `designer_tool`.
3. **Kiểm:** nhờ agent "get current page" → trả đúng trang.

### 3.3 Figma bridge `figma-agent` (bắt buộc để đọc Figma)

Chạy cục bộ, dùng được với Figma Free, không tốn lượt gọi.

1. Trong Claude Code:
   ```
   /plugin marketplace add jangtrinh/design-os-figma-plugin
   /plugin install design-os-figma-plugin@design-os-figma-plugin
   ```
2. Figma Desktop → **Plugins → Development → Import plugin from manifest…** → chọn `plugin/manifest.json` trong thư mục plugin vừa cài (`~/.claude/plugins/cache/design-os-figma-plugin/design-os-figma-plugin/<version>/plugin/manifest.json`, hoặc trong `~/.claude-profiles/<profile>/…`).
3. Mở file Figma của project → chạy plugin **DESIGN:OS Bridge** (để panel mở khi làm việc).
4. Harness gọi qua `skills/webflow-section-build/scripts/figma.sh` (tự tìm `figma-agent` ở mọi profile, chạy từ `/tmp/wf-fig` để log không rơi vào repo).

**Kiểm:**
```bash
~/skills/webflow-harness/skills/webflow-section-build/scripts/figma.sh status --peek
```
→ `"connected": true` và có `plugins[0].fileName`.

### 3.4 Figma MCP chính thức (tuỳ chọn)

Plugin `figma` của Claude Code (`/plugin install figma@claude-plugins-official`). Gói Starter giới hạn lượt gọi → hết lượt thì dùng bridge 3.3. Bắt buộc nạp skill `figma-use` trước khi gọi `use_figma`.

### 3.5 Trình duyệt để đo

Dùng browser pane của app desktop (tool `mcp__Claude_Browser__*`). Các check JS (`checks/`) chạy trong trang thật qua `javascript_tool`.
- **Tab đo phải ở mặt trước** (tab nền bị dừng `requestAnimationFrame` → animation "kẹt" giả). `stuck-elements.js` tự từ chối khi rAF bị dừng.
- Designer và tab đo không cùng ở mặt trước được: đổi tab (`tabs_select`) trước mỗi bước.

---

## 4. Nối một project

### 4.1 Chạy installer

```bash
~/skills/webflow-harness/install.sh <project-dir>         # project đã có
~/skills/webflow-harness/install.sh --new <project-dir>   # project mới: chép templates/ (không ghi đè)
```
Installer: symlink `<project>/.harness/checks` → `checks/`, thêm `.harness/checks` vào `.gitignore` (symlink tuyệt đối, mỗi máy tự tạo), `--new` chép `CLAUDE.md`, `.claude/rules/project-rules.md`, `docs/`, `.harness/`, rồi chạy doctor.

### 4.2 Vite dev server cho phép đọc checks

```js
// vite.config.js
server: {
  host: 'localhost', port: 3000, cors: true,
  fs: { allow: ['.', `${process.env.HOME}/skills/webflow-harness/checks`] },
}
```
Check được nạp trên trang thật bằng `import('http://localhost:3000/.harness/checks/<file>.js')`.

### 4.3 Nối JS với Webflow (`?dev`)

Mẫu đang dùng (xem `src/config.js`, `vite.config.js`, `netlify.toml` của project ACT):
1. Webflow → Site settings → Custom code: nạp CDN trước (GSAP + ScrollTrigger + SplitText, Barba, Lenis, jQuery của Webflow), rồi
   ```html
   <script type="module" src="https://<project>.netlify.app/config.js" crossorigin="anonymous"></script>
   ```
2. `config.js`: URL có `?dev` và `localhost:3000` chạy → nạp `src/main.js` từ Vite (HMR); ngược lại nạp `main.js` production trên Netlify. Chế độ dev nhớ trong `sessionStorage`.
3. `npm run dev` (người làm tự chạy) → mở `https://<site>.webflow.io/<slug>?dev`.
4. Production: `npm run build` → Netlify publish `dist/` (`config.js` build riêng).

### 4.4 Điền thông tin project

- `.claude/rules/<project>-rules.md` (đổi tên từ `project-rules.md`): mục P0 site ID, page ID, Figma file/node, URL live/Designer, app ID bridge; biến, thang chữ, component, trang mẫu Tablet.
- `.harness/config.json`: `site` (URL live), `pages` (`<file trong src/pages>` → slug), `textComponentAllow`.
- `CLAUDE.md`: tên project, luật cứng riêng (ví dụ: tự publish hay không, ai push JS).

### 4.5 Hook (chặn luật dễ quên)

`install.sh` chép `templates/.claude/settings.json` vào project nếu chưa có; project đã có `settings.json` thì installer không đụng tới, doctor báo thiếu → chép tay khối `hooks` từ template. `settings.json` được commit cùng project, nên máy khác pull về là có hook. Ba hook (thiếu harness thì guard/stop-clean tự bỏ qua, session-start in lệnh cài):
- `hooks/session-start.mjs` (SessionStart): tự nối `.harness/checks`, tự link skill còn thiếu (hiện từ session sau), báo `webflow-harness @ <commit>` để ghi vào run (`validation.json` → `harness`) và baseline (`runGates({ harness })`), nhắc `npm install`, nhắc harness còn sửa chưa push.
- `hooks/guard.mjs` (PreToolUse): **chặn** ghi `grid-column/row/area` qua MCP; **hỏi** trước khi ghi vào trang/class được bảo vệ, `git push`, `rm -rf` ngoài `/tmp`.
- `hooks/stop-clean.mjs` (Stop): còn file tạm / log debug trong repo → không cho agent dừng một lần, kèm danh sách (gate 13).

Trang/class được bảo vệ là **dữ liệu của project**, khai trong `.harness/config.json`:
```json
"protected": { "note": "lý do", "pages": { "home": "<pageId>" }, "classPrefixes": ["home-"] }
```
Hook nạp khi mở session; sửa `settings.json` xong thì mở session mới (hoặc `/hooks` để xem).

**Kiểm:**
```bash
~/skills/webflow-harness/install.sh --doctor <project-dir>    # mọi dòng ✓
node ~/skills/webflow-harness/checks/trigger-selectors.mjs     # chạy ở root project → mọi trang ok
```

---

## 5. Chuyển máy / bàn giao — checklist

**Máy cũ, trước khi đi:** `install.sh --doctor <project>` không còn dòng "harness còn sửa chưa commit"; harness và project đều đã push.

**Máy mới (project đã nối harness, như ACT):**
```bash
mkdir -p ~/skills && git clone https://github.com/nqnduy/webflow-harness.git ~/skills/webflow-harness
~/skills/webflow-harness/install.sh            # link skill (cần trước session đầu tiên)
git clone <repo project> && cd <project> && npm install
```
Mở Claude Code trong project: hook SessionStart tự nối `.harness/checks` và báo commit harness. Còn lại là đăng nhập, mỗi máy tự làm một lần:
- [ ] Webflow: connector/MCP đúng workspace (3.1); Designer kèm app bridge (3.2).
- [ ] Figma: plugin cài, manifest import, panel DESIGN:OS Bridge mở trong file project (3.3).
- [ ] Quyền push repo project (SSH key / `gh auth`) nếu sẽ push.
- [ ] `npm run dev`; `?dev` nạp `src/main.js` (console: "Connected to local dev server").
- [ ] `install.sh --doctor <project>` toàn ✓; `node ~/skills/webflow-harness/checks/trigger-selectors.mjs` mọi trang ok.

**Mang theo nhờ git (không cần chép tay):** luật lõi, skill, check, hook (harness); `CLAUDE.md`, luật project, `docs/` (kho, task, quyết định, bài học), `.harness/runs` + `baselines` + `config.json`, `.claude/settings.json` (project).
**Không mang (mỗi máy tự có):** token/OAuth, `settings.local.json`, symlink `.harness/checks`, memory cá nhân `~/.claude/projects/…` (mọi luật cần thiết phải nằm trong repo, không chỉ trong memory).

Người nhận mới đọc: `README.md` (2 lớp), `core/webflow-rules.md`, `core/quality-gates.md`, luật project, `docs/inventory.md`, `docs/tasks/active.md`.

---

## 6. Sự cố thường gặp

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Mọi lệnh Webflow trả `401 Request not authorized` (kể cả list sites) | Token OAuth bị thu hồi (vd sau khi đổi subdomain/quyền site); session giữ token cũ | `/mcp` → `webflow` → xoá xác thực → đăng nhập lại; vẫn lỗi → dùng connector claude.ai hoặc mở session mới |
| `403 missing_scopes` | Token thiếu quyền | Kết nối lại, cấp đủ quyền workspace |
| `designer_tool`: "Unable to connect to Webflow Designer" | Tab Designer ở nền / app bridge chưa mở | `tabs_select` tab Designer; mở lại link `?pageId=…&app=…`, chờ ~15s |
| Trang Designer chuyển sang login / 403 | Subdomain site đổi hoặc phiên Webflow hết | Mở URL Designer mới (`<subdomain mới>.design.webflow.com`), người dùng tự đăng nhập |
| Animation "kẹt", hero không chạy khi đo | Tab đo ở nền → rAF dừng | `tabs_select` tab đo, tải lại, đo lại; kiểm rAF trước khi kết luận |
| `figma.sh`: `E_NO_PLUGIN` / "Unable to establish connection" | Panel DESIGN:OS Bridge chưa mở / plugin đang khởi động | Mở plugin trong file Figma; chạy lại lệnh lần nữa |
| Figma MCP chính thức báo hết lượt | Gói Starter | Dùng `figma.sh` (3.3) |
| Repo project xuất hiện `design/figma*.jsonl` | Broker `figma-agent` khởi động khi đang đứng trong repo | Tắt broker cũ (`pgrep -f "figma-agent.js __broker"` rồi `kill`), xoá `design/`; `figma.sh` mới tự chạy broker từ `/tmp/wf-fig` |
| `/` không thấy skill | Skill link vào profile khác | Chạy `install.sh` với `CLAUDE_CONFIG_DIR` của profile đang dùng |
| Agent không biết luật lõi | Repo không ở `~/skills/webflow-harness` → `@import` hỏng | Chuyển repo về đúng chỗ, chạy lại `install.sh` |
| `?dev` vẫn chạy bản production | Vite chưa chạy hoặc khác cổng 3000 | `npm run dev`; console phải có "Connected to local dev server" |
| `import('http://localhost:3000/.harness/checks/…')` lỗi 403 | Thiếu `server.fs.allow` | Thêm cấu hình 4.2, khởi động lại Vite |
