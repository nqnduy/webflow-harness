# Page Section Skeleton Workflow

**Mỗi section viết tay như `src/pages/home.js` (Mẫu 1 hero, Mẫu 2 section dưới). Không sinh tween tự động theo tên class.**

Template để tạo nhanh một section/page theo pattern của `src/pages/home.js`. Hai mẫu chuẩn: `HomeHero` (section đầu trang) và `HomeStatistics` (section bên dưới).

## Checklist

1. Đọc DOM thật trước khi viết selector: Webflow MCP, hoặc bản staging (URL live ở luật project P0) `/<trang>` khi MCP chưa kết nối (trang phải đã publish).
2. Thay placeholder `page-section` bằng class thật (`<trang>-<section>-wrap`).
3. Scope mọi selector qua `this.el` bằng `scopedElement` / `scopedElements` (import từ `utils/helpers.js`, không định nghĩa lại).
4. Chọn mẫu: section nằm trong màn hình đầu → **Hero**; còn lại → **TriggerSetup**.
5. Đăng ký class trong object page (`HomePage`, …). Thứ tự key = thứ tự setup.
6. Trang mới: thêm namespace vào `PAGE_MODULES` trong `src/main.js` (view Barba tự sinh từ object này; namespace = `data-barba-namespace` của `.main-inner`).
7. `destroy()` luôn gọi `destroyMasterTimelines(this)`; `animationReveal()` cũng gọi nó trước khi đăng ký timeline mới.
8. Kiểm tra: `npm run build` (cần `npm install` trước) và `node --check` cho file đã sửa.

## Vòng đời (do `PageManager` gọi)

| Hook | Khi nào |
|---|---|
| `trigger(data)` | đầu `onceSetup` / `enterSetup`: tìm `this.el`, đăng ký trigger |
| `setup(data, mode)` | ngay sau `trigger`; `mode` = `'once'` (tải trang đầu) hoặc `'enter'` (Barba) |
| `playOnce()` / `playEnter()` | khi trang được hiện, sau khi mọi `MasterTimeline` đã ready |
| `onTrigger()` | `TriggerSetup` gọi một lần khi section cách viewport nửa màn hình |
| `destroy()` / `cleanTrigger()` | trước khi rời trang |

Đặt `deferSetup = true` trong constructor để `setup()` chạy lúc rảnh (idle) hoặc khi gần viewport (xem `USE_IDLE_SECTION_PREWARM` trong `core/page-manager.js`).

## Mẫu 1: Hero (section đầu trang)

```js
export class PageHero {
   constructor() {
      this.el = null;
      this.tlOnce = null;
      this.tlEnter = null;
   }
   setup(data, mode) {
      this.el = scopedElement(data?.next?.container || document, '.page-hero-wrap');
      if (!this.el) return;
      this.interact();
      if (mode === 'once') {
         this.setupOnce(data);
      } else if (mode === 'enter') {
         this.setupEnter(data);
      }
   }
   setupOnce(data) {
      this.tlOnce = gsap.timeline({ paused: true });
      this.animationReveal(this.tlOnce);
   }
   setupEnter(data) {
      this.tlEnter = gsap.timeline({ paused: true });
      this.animationReveal(this.tlEnter);
   }
   playOnce() {
      this.tlOnce?.play();
   }
   playEnter() {
      this.tlEnter?.play();
   }
   animationReveal(timeline) {
      destroyMasterTimelines(this);
      addMasterTimeline(this, { timeline, allowMobile: true, tweenArr: [ /* ... */ ] });
   }
   interact() {
   }
   destroy() {
      destroyMasterTimelines(this);
      this.tlOnce?.kill();
      this.tlEnter?.kill();
      this.tlOnce = null;
      this.tlEnter = null;
   }
}
```

## Mẫu 2: TriggerSetup (section bên dưới)

```js
export class PageSection extends TriggerSetup {
   constructor() {
      super();
      this.el = null;
   }
   trigger(data) {
      this.el = scopedElement(data?.next?.container || document, '.page-section-wrap');
      if (!this.el) return;
      this.setTrigger(this.el);
   }
   onTrigger() {
      this.animationReveal();
   }
   setup() {
      if (!this.el) return;
      this.interact();
   }
   animationReveal() {
      destroyMasterTimelines(this);
   }
   interact() {
   }
   destroy() {
      this.cleanTrigger();
      destroyMasterTimelines(this);
   }
}
```

## Imports

```js
import { PageManager, TriggerSetup } from '../core/page-manager.js';
import { addMasterTimeline, addBatchedItemTimelines, destroyMasterTimelines } from '../core/master-timeline.js';
import { cvUnit, scopedElement, scopedElements } from '../utils/helpers.js';
import { FadeSplitText, FadeIn } from '../animation.js';
```

Khi bắt đầu làm animation, đọc `core/animation-mastertimeline.md`.

## Đăng ký page

```js
export const Page = {
   Hero: PageHero,
   Section: PageSection,
};

export default class PageManagerModule extends PageManager {
   constructor() {
      super(Page);
   }
}
```

```js
// src/main.js
const PAGE_MODULES = {
   home: () => import('./pages/home.js'),
   abt: () => import('./pages/abt.js'),   // namespace = tiền tố class trang (pmc, cer, abt)
};
```

Footer là global: nằm trong `src/main.js` (class `Footer`, dựng lại mỗi lần chuyển trang). Không thêm footer vào object page.
