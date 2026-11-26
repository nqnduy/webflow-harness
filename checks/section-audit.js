// Evidence check: per-section layout audit of one page document.
// Usage (javascript_tool on any published page of the site): load the page in iframes of a given width, then
//   const { audit } = await import('http://localhost:3000/.harness/checks/section-audit.js'); audit(iframe.contentDocument)
// Reports per section: height, horizontal overflow (elements past the viewport edge) and
// container children that end below the section (spill into the next one).
// ponytail: geometry only; it does not compare against Figma (use review-layout for that).
export function audit(doc) {
   const w = doc.defaultView;
   const vw = doc.documentElement.clientWidth;
   const rem = parseFloat(w.getComputedStyle(doc.documentElement).fontSize);
   // Elements meant to bleed or scroll sideways: marquees, sliders, decorative layers, masked lists.
   const intentional = (el) => el.closest('[data-marquee], .swiper, [class*="-cms"], [class*="-bg"], .section-edge, [class*="-track-visual"]')
      || w.getComputedStyle(el).position === 'absolute';
   // Clipped by an ancestor with overflow hidden/clip that itself sits inside the viewport (e.g. book cover in book-card).
   const clipped = (el) => {
      for (let p = el.parentElement; p && p !== doc.body; p = p.parentElement) {
         if (/hidden|clip/.test(w.getComputedStyle(p).overflow)) { const r = p.getBoundingClientRect(); return r.left >= -1 && r.right <= vw + 1; }
      }
      return false;
   };
   // Shared sections whose overlap is by design (same on Home): CTA card over the footer, testimonial photo.
   const SHARED = /^(cta|testimonial)$/;
   return [...doc.querySelectorAll('.main-inner section')].filter((s) => !SHARED.test(s.classList[0])).map((s) => {
      const sr = s.getBoundingClientRect();
      const overflowX = [...s.querySelectorAll('*')].filter((el) => {
         const r = el.getBoundingClientRect();
         return r.width > 0 && (r.right > vw + 1 || r.left < -1) && !intentional(el) && !clipped(el);
      }).map((el) => el.classList[0]).filter((c, i, a) => c && a.indexOf(c) === i);
      const container = s.querySelector(':scope > .container');
      const spill = container ? [...container.children].filter((el) => {
         const r = el.getBoundingClientRect();
         return r.height > 0 && r.bottom > sr.bottom + 2 && w.getComputedStyle(el).position !== 'absolute';
      }).map((el) => `${el.classList[0]} +${((el.getBoundingClientRect().bottom - sr.bottom) / rem).toFixed(1)}rem`) : [];
      return { section: s.classList[0], h: +(sr.height / rem).toFixed(1), overflowX, spill };
   });
}
