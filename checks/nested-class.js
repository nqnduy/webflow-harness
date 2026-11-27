// Evidence check: one class = one role. Reports section classes that appear inside an element with the same class
// (e.g. `.cer-who-title` used for the section title wrapper, the list wrapper AND each item's title/desc wrappers).
// Overloaded classes make selectors like `.x > .y-title .heading` match the wrong elements (text split twice → stuck)
// and turn a per-role fix (max-width for one line break) into a layout bug elsewhere.
// Usage: audit(new DOMParser().parseFromString(await (await fetch('/<slug>')).text(), 'text/html'), { prefix: /^(pmc|cer|abt)-/ })
// Default prefix: the section prefixes found on the page (`home-hero` → `home-`), so utility classes (`display-contents`) are skipped.
export function audit(doc, { prefix } = {}) {
   if (!prefix) {
      const ps = [...new Set([...doc.querySelectorAll('.main-inner section')].map((s) => s.classList[0]?.match(/^([a-z0-9]+)-/)?.[1]).filter(Boolean))];
      prefix = new RegExp(`^(${ps.join('|') || '$^'})-`);
   }
   const out = new Set();
   doc.querySelectorAll('.main-inner section [class]').forEach((e) => {
      const c = String(e.className.baseVal ?? e.className).split(' ')[0];
      if (c && prefix.test(c) && e.parentElement?.closest('.' + CSS.escape(c))) out.add(`${e.closest('section')?.classList[0]} › .${c} nested in itself`);
   });
   return [...out];
}
