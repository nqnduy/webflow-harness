---
name: review-layout
description: Audit the layout of one or more Webflow sections/pages (any project using webflow-harness) against Figma at Desktop, Tablet and Mobile: spacing, columns, line breaks, shapes, overflow, plus whether every element animates. Use after building a page or when the user asks to audit/check/so design.
---

# Review layout Webflow ↔ Figma

Measure; do not list rules. For each finding, report **section › class › breakpoint: Webflow value vs Figma value → fix**. Report only what you have measured.

## 0. Evaluate open harness fixes
Read the run index in the project's `.harness/README.md`. For each `Proposed` run in the area under review, run its `Verify` step and record the result:
- the failure did not come back → `Accepted`;
- it came back → `Rejected`, and revert the fix.

## Measure
- **Webflow:** open the project's live URL (project rules P0) `/<page>` (or the Designer canvas if it is not published yet). Read rects and computed styles with JS, at 1920, 830 (Tablet) and 393 (Mobile).
- **Figma:** use `figma.sh exec-js` on the section node (desktop and mobile frames). Read w/h, padding/gap, layoutSizing, rotation, fills/opacity, and text line counts.
- Convert Webflow sizes to Figma px: px × (1920 / viewport) at Desktop; for Mobile use the 393 frame.

## Screenshot first (mandatory)
Screenshot **every section** at 834 and 393 (scroll each into view after animations finish) and look at it before measuring. Scripts cannot see text clipped by `overflow: hidden` or blocks that are cramped but not overflowing. Do not report done without these screenshots (run-007).

## Check each section
1. **Spacing:** padding of the section, gaps, margins. When a value differs, check whether it compensates a neighbouring spacing (rules §9) before calling it a mismatch.
2. **Columns:** span of every block (rules §1, §8), measured on the widest child, not the wrapper.
3. **Line breaks:** the number of lines of every heading and description matches Figma.
4. **Shapes:** brand shapes (project rules, e.g. ACT tilted ellipses) checked against the Figma node (w ≠ h, rotation). Icons must be the Figma SVG.
5. **Overflow:** no block spills into the next section or past the container; the hero clears the header.
6. **Tablet:** follow the project's Tablet reference page (project rules) when a section has the same shape; otherwise values follow ÷1.618 and font size is not divided (text gaps and collage padding keep Desktop, rules §10). Elements tied to a line of text keep their Desktop size. Mobile does not inherit Tablet placement.
7. **Text component (mandatory):** run `.harness/checks/text-component.js` (gate 3) on the published page; it must return `[]` or only exceptions the user approved (run-009).
8. **Animation (`?dev`):** first run `node .harness/checks/trigger-selectors.mjs` (gate 8, all `ok`). A block that drops far below its timeline's trigger on Tablet/Mobile needs its own trigger. every visible element animates, in DOM order, with nothing sitting still. After scrolling every section, run `.harness/checks/stuck-elements.js`; it must return `stuck: []`, and every element must visibly animate in the screenshots.

## Then
- Fix what is clearly wrong. Ask the user about shared classes used by the old pages the project marks as off-limits (project rules).
- Record new kinds of mistakes: shared ones in `~/skills/webflow-harness/core/lessons.md` (+ `CHANGELOG.md`), project-only ones in `docs/memory/lessons.md`; open a harness run for each one. Report against `core/quality-gates.md`.
