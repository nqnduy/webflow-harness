---
name: fix-bug
description: Fix a visual, layout, responsive, animation or interaction bug on a Webflow site (any project using webflow-harness) reported by the user (often a screenshot + short message). Use for "sai design", "lệch", "không anim", "lỗi layout", etc.
---

# Fix bug

1. **Locate it.** Map the screenshot to the page, section, class and breakpoint. The screenshot width tells you the breakpoint: ≤767 is Mobile, ≤991 is Tablet.
2. **Check `~/skills/webflow-harness/core/lessons.md`, then the project's `docs/memory/lessons.md` and `known-issues.md`.** The bug may be a known class of mistake.
3. **Measure; don't guess.**
   - Layout: read computed styles and rects (`?dev` page or Designer canvas iframe), and read class styles with `query_styles` for `main`, `medium` and `small`.
   - Design: read the Figma node (`figma.sh exec-js`), including w/h/rotation, fills/opacity and layout.
   - Animation: read the section class in `src/pages/<page>.js` (hand-written like Home); after scrolling, run `.harness/checks/stuck-elements.js`.
4. **Fix the root cause, where every caller is covered.**
   - Shared class: only with the user's OK when off-limits pages use it (project rules).
   - Fix the same class of bug on **every new page of the project** (project rules list them), at every breakpoint, not just the one in the screenshot.
5. **Keep the other breakpoints intact.** After writing Tablet, write the Desktop value into Mobile wherever Mobile has no value of its own.
6. **Verify** on the canvas or `?dev` at the reported breakpoint and at the other two.
7. **Open a harness run** in `.harness/runs/` (see `.harness/README.md`): evidence, root cause, the 6 questions, and the harness fix set to `Proposed`.
8. **Record the lesson** (mistake → prevention): reusable on other sites → `~/skills/webflow-harness/core/lessons.md` (and `core/webflow-rules.md` if it is a rule, `checks/` if a script can catch it, one line in `CHANGELOG.md`); this site only → `docs/memory/lessons.md` / `.claude/rules/<project>-rules.md`. If it is unfixed, add it to `known-issues.md`.
9. **Run the relevant quality gates** (`~/skills/webflow-harness/core/quality-gates.md`) and report which ran, with numbers.
10. **Dọn file tạm** (rules §13, gate 13): log debug, file `.bak`, ảnh/spec trong `/tmp/wf-*` do lần sửa này sinh ra.
