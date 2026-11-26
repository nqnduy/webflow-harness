# Architecture

- Webflow site `<slug>` `<siteId>`; ID trang + Figma: `.claude/rules/<project>-rules.md` P0.
- JS: `src/` (Vite → Netlify). `src/main.js` (Barba, PageManager, `PAGE_MODULES`), `src/pages/<page>.js` (section viết tay), `src/components/`, `src/animation.js` (MasterTimeline, FadeIn, FadeSplitText, CountUp…), `src/utils/helpers.js`.
- Dev: `npm run dev` (localhost:3000), kiểm trên `<slug>?dev`.
