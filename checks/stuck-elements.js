// Evidence check: after every section has played its reveal, nothing may stay hidden or offset.
// Usage (javascript_tool, on the page under test with ?dev): scroll through the page first, wait ~3s, then
//   const {run}=await import('http://localhost:3000/.harness/checks/stuck-elements.js?'+Date.now()); run()
// Returns { checked, stuck: [ "section › class: reason" ] }. Empty `stuck` = every element finished its tween.
// Read-only: it never creates tweens (unlike autoTweens), so it is safe on the tab you are looking at.
export function run(doc = document) {
   const W = doc.defaultView;
   const out = [];
   let checked = 0;
   doc.querySelectorAll('.main-inner section *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const s = W.getComputedStyle(el);
      if (s.visibility === 'hidden' || s.display === 'none' || el.closest('.accordion-content, .swiper-slide:not(.swiper-slide-visible) .x')) return;
      checked++;
      const name = `${el.closest('section')?.classList[0]} › ${el.classList[0] || el.tagName.toLowerCase()}`;
      // Split-text lines left translated (line-mask reveal not played).
      if (el.classList.contains('bp-line')) {
         const m = new W.DOMMatrix(s.transform);
         if (Math.abs(m.m42) > 1) out.push(`${name}: line offset ${Math.round(m.m42)}px "${el.textContent.trim().slice(0, 24)}"`);
         return;
      }
      // gsap leaves inline opacity while a tween has not finished.
      if (el.style.opacity !== '' && +el.style.opacity < .99) out.push(`${name}: inline opacity ${el.style.opacity}`);
   });
   return { checked, stuck: out.filter((v, i, a) => a.indexOf(v) === i).slice(0, 40) };
}
