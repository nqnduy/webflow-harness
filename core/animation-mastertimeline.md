# MasterTimeline Page Animation Workflow

Section skeletons and lifecycle: `core/page-section-skeleton.md`. Hand-written reference: the project's first finished page (ACT: `HomeHero` / `HomeStatistics` in `src/pages/home.js`). Shared blocks: `src/components/` (`Cta`, `Testimonial`).

## DOM audit

1. Read the real DOM before writing selectors: Webflow MCP, or the published staging page (live URL in project rules P0, `/<page>`) when MCP is not connected.
2. Identify the section root (`<page>-<section>-wrap`) and scope every selector to it with `scopedElement` / `scopedElements` from `src/utils/helpers.js`. Do not redefine them in page files.
3. Target text nodes directly: animate `.heading` and `.txt` on the actual element, never a large wrapper. With the shared `Text` component, instances with the Heading variant render as `div.txt.heading.*`; both `.heading` and `.txt` selectors match them.
4. Buttons: animate the link wrapper (`<page>-<section>-links > *`), not the inner `.btn` parts.

## Item breakdown

Every card/item is an array of small animations, in this order:

1. Item itself (`FadeIn`).
2. Image/icon (`FadeIn`).
3. Heading (`FadeSplitText`).
4. Supporting text (`FadeSplitText`).
5. Links/buttons (`FadeIn` or `FadeSplitText`).

Do not animate a complex card as one large tween.

## Trigger selection

- **Dense vertical list:** trigger the wrapper once and stagger the item animation array.
- **Large cards spaced far apart:** each card owns its trigger.
- **Grid with one visible row or roughly 1.5 rows:** use `addBatchedItemTimelines` (row grouping) and stagger items within each batch.
- **Adjacent buttons:** put each button in the tween array so they stagger independently.

Do not create an individual trigger for every item in a dense list or visible grid.

## Timeline structure

Shared helpers live in `src/core/master-timeline.js`; import them, never recreate them:

```js
import { addMasterTimeline, addBatchedItemTimelines, destroyMasterTimelines } from '../core/master-timeline.js';
```

- **Hero (above the fold):** pass a paused timeline (`tlOnce` / `tlEnter`) to `addMasterTimeline({ timeline })`. `playOnce()` / `playEnter()` just call `.play()`: `main.js` (`setupAndPlay`) already waits for every MasterTimeline to be ready before firing `oncePlay` / `enterPlay`. The hero has no ScrollTrigger of its own.
- **Below the fold:** build the timelines inside `onTrigger()` → `animationReveal()` (see `TriggerSetup`). Without a `timeline` option, MasterTimeline creates a ScrollTrigger timeline, so **always pass `scrollTrigger: { trigger: <element> }`**; there is no default trigger.
- Keep the default MasterTimeline stagger. No arbitrary delays, no setup work inside trigger callbacks.

## Mobile

Below 768px, `addMasterTimeline`, `addBatchedItemTimelines` and every tween are skipped unless they get `allowMobile: true`. Elements then stay in their final (visible) state.

## Visual rules

- Images such as hero/card images use `FadeIn`; avoid `ScaleInset` unless explicitly requested.
- A parent item fades in before its internal elements.
- Footer is global: animate it in `Footer.animationReveal()` in `src/main.js`, never per page.

## Cleanup

Call `destroyMasterTimelines(owner)` in every section `destroy()` (and at the start of `animationReveal()`), then kill local GSAP timelines and clear references. This prevents duplicate triggers, early animations and stale timelines across page transitions.

## Initial visibility gate

Webflow uses `[df-init]` as the initial CSS visibility gate (`data-init-hidden` is not used). `setupAndPlay` in `src/main.js` removes it after `*Setup` and once every MasterTimeline is ready, then fires `*Play` on the next frame, so no frame renders before initial states are set. Every element hidden by `df-init` must have a timeline that can actually play.

## Shared page templates

When several Webflow pages share a `data-barba-namespace` and DOM structure, write one page module and map that namespace once in `PAGE_MODULES` (`src/main.js`). Use shared class selectors and let CMS content vary.

## Verification

```bash
npm run build
node --check src/pages/<page>.js
```

Before handoff, check that `animationReveal()` is implemented, selectors match the Webflow DOM, no trigger calls `.play()` directly, and below-the-fold MasterTimelines have a `scrollTrigger.trigger`.
