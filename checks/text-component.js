// Evidence check (rules §5): every piece of plain text in a page section must come from the `Text`
// component (published as `[data-wf--text--variant]`) or be a real heading (`.heading`). Reports hand-typed
// text blocks: a `div.txt` that is not an instance, or an element with its own class.
// Button/Link internals (`.btn-txt`, `.link-txt`) and Webflow form chrome (labels, checkbox/radio labels, success/fail) pass.
// `allow`: extra selector for exceptions the user approved (bold mid-sentence paragraphs: Text Block `div.txt` +
// `strong.fw-*`, since Text Content cannot hold inline children). Per project: `.harness/config.json` → textComponentAllow
// (dev: `fetch('http://localhost:3000/.harness/config.json')`).
// Usage (live site, published): audit(new DOMParser().parseFromString(await (await fetch('/<slug>')).text(), 'text/html')) → [ "section › element.class: \"text…\"" ]
export function audit(doc, { allow = '' } = {}) {
   allow = ['script', 'style', allow].filter(Boolean).join(', ');
   const out = [];
   const ok = '[data-wf--text--variant], .heading, .btn-txt, .link-txt, select, label, .w-form-label, .w-form-done, .w-form-fail';
   const walker = doc.createTreeWalker(doc.querySelector('.main-inner') || doc.body, NodeFilter.SHOW_TEXT);
   for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent.trim();
      const el = n.parentElement;
      if (!t || !el.closest('section') || el.closest(ok) || el.closest(allow) || el.closest('[aria-hidden="true"]')) continue;
      out.push(`${el.closest('section').classList[0]} › ${el.tagName.toLowerCase()}.${[...el.classList].join('.')}: "${t.slice(0, 40)}"`);
   }
   return [...new Set(out)];
}
