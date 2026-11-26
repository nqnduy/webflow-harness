// Evidence check: blocks stacked vertically with no breathing room (touching or overlapping).
// For every grid/flex container in each section, compares children that share horizontal space:
// reports pairs whose vertical gap is < `min` px (incl. overlaps). Intentional overlaps
// (absolute layers, collage cards, section-edge, marquee clones) are skipped.
// Usage: audit(iframe.contentDocument, { min: 8 }) → [ "section › a ↕ b: gap Npx" ]
export function audit(doc, { min = 8 } = {}) {
   const W = doc.defaultView;
   const out = [];
   const skip = (el) => {
      const s = W.getComputedStyle(el);
      return s.position === 'absolute' || s.position === 'fixed' || s.display === 'none'
         || el.matches('.section-edge, .anim-marquee, [class*="-accent"], [class*="-blob"], [class*="-bg"]');
   };
   doc.querySelectorAll('.main-inner section .container, .main-inner section .container *').forEach((box) => {
      const kids = [...box.children].filter((k) => !skip(k)).map((k) => ({ k, r: k.getBoundingClientRect() })).filter(({ r }) => r.width > 4 && r.height > 4);
      if (kids.length < 2) return;
      const s = W.getComputedStyle(box);
      const isRow = s.display.includes('flex') && !s.flexDirection.startsWith('column');
      if (isRow && s.flexWrap === 'nowrap') return; // single horizontal row: no vertical stacking
      for (let i = 0; i < kids.length; i++) for (let j = 0; j < kids.length; j++) {
         if (i === j) continue;
         const a = kids[i].r, b = kids[j].r;
         const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
         if (overlapX < 8 || b.top < a.top) continue; // b must be below a and share columns
         const gap = Math.round(b.top - a.bottom);
         // only the nearest block below a
         const nearer = kids.some(({ r }, n) => n !== i && n !== j && r.top >= a.bottom - 1 && r.bottom <= b.top + 1 && Math.min(r.right, a.right) - Math.max(r.left, a.left) > 8);
         if (nearer || gap >= min || gap < -400) continue;
         const name = (e) => (e.className.baseVal ?? e.className).split(' ')[0] || e.tagName.toLowerCase();
         out.push(`${box.closest('section')?.classList[0]} › ${name(kids[i].k)} ↕ ${name(kids[j].k)}: gap ${gap}px`);
      }
   });
   return [...new Set(out)];
}
