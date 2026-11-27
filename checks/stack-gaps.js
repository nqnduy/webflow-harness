// Evidence check: blocks stacked vertically with no breathing room.
//
// textGaps(doc) → { "<section> › <a> ↕ <b>#n": gapPx } : vertical gap between the *glyphs* of consecutive text
//   blocks (Text instances / headings) that share columns inside one section. Measured on text ranges, not element
//   boxes, so padding/borders of list rows don't count as space and SVG paths / split-text line masks are ignored.
// compare(desktop, other, { ratio, floor }) → pairs whose gap shrank below `ratio` × Desktop gap and is under
//   `floor` px: the classic Tablet/Mobile bug (text gaps divided by 1.618 while font size stays).
// audit(doc, { min }) → legacy list of text pairs closer than `min` px at this width (no Desktop reference).
// Usage: load the page in hidden iframes at 1920 and 834/393, then compare(textGaps(d1920), textGaps(d834)).
const TEXT = '[data-wf--text--variant], .heading, .txt';

export function textGaps(doc) {
   const W = doc.defaultView;
   const out = {};
   const glyphBox = (el) => {
      const r = doc.createRange();
      r.selectNodeContents(el);
      const rects = [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1);
      if (!rects.length) return null;
      return { top: Math.min(...rects.map((q) => q.top)), bottom: Math.max(...rects.map((q) => q.bottom)), left: Math.min(...rects.map((q) => q.left)), right: Math.max(...rects.map((q) => q.right)) };
   };
   // Name a text block by its nearest role wrapper (-title, -desc…) inside the section, else its nearest classed ancestor.
   const name = (e) => {
      const sec = e.closest('section');
      const cls = (n) => String(n.className.baseVal ?? n.className).split(' ')[0];
      for (let p = e; p && p !== sec; p = p.parentElement) if (cls(p).match(/-(title|desc|label|txt|name|role|value|head|subtitle|price|freq|link|links|btn|intro)$/)) return cls(p);
      for (let p = e.parentElement; p && p !== sec; p = p.parentElement) if (cls(p) && !cls(p).startsWith('txt')) return cls(p);
      return cls(e);
   };
   // Text inside a collapsed box (closed accordion, hidden tab panel) has no visible gap to measure.
   const collapsed = (el) => { for (let p = el; p; p = p.parentElement) { const r = p.getBoundingClientRect(); if (r.height < 1 || W.getComputedStyle(p).visibility === 'hidden') return true; } return false; };
   doc.querySelectorAll('.main-inner section').forEach((sec) => {
      const blocks = [...sec.querySelectorAll(TEXT)]
         .filter((el) => !el.parentElement.closest(TEXT) && !el.closest('svg, [aria-hidden="true"], .w-dyn-empty, .w-condition-invisible'))
         .filter((el) => { const s = W.getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && !collapsed(el); })
         .map((el) => ({ el, b: glyphBox(el) }))
         .filter(({ b }) => b);
      const count = {};
      for (let i = 0; i < blocks.length; i++) {
         const a = blocks[i].b;
         // nearest text block below a that shares columns
         let best = null;
         for (let j = 0; j < blocks.length; j++) {
            if (i === j) continue;
            const b = blocks[j].b;
            if (b.top < a.bottom - 2) continue;
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) < 8) continue;
            if (!best || b.top < best.b.top) best = blocks[j];
         }
         if (!best) continue;
         const gap = Math.round(best.b.top - a.bottom);
         if (gap > 200) continue;
         const key0 = `${sec.classList[0]} › ${name(blocks[i].el)} ↕ ${name(best.el)}`;
         count[key0] = (count[key0] || 0) + 1;
         out[`${key0}#${count[key0]}`] = gap;
      }
   });
   return out;
}

export function compare(desktop, other, { ratio = 0.6, floor = 12 } = {}) {
   const out = [];
   for (const [k, g] of Object.entries(other)) {
      const d = desktop[k];
      if (d == null || d <= 0) continue;
      if (g < floor && g < d * ratio) out.push(`${k.replace(/#\d+$/, '')}: ${g}px (Desktop ${d}px)`);
   }
   return [...new Set(out)];
}

export function audit(doc, { min = 8 } = {}) {
   return [...new Set(Object.entries(textGaps(doc)).filter(([, g]) => g < min).map(([k, g]) => `${k.replace(/#\d+$/, '')}: gap ${g}px`))];
}
