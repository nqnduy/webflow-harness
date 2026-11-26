// Evidence check: headings whose last line holds a single word (orphan), per section.
// Run on a page (any width) via javascript_tool: const {run}=await import('http://localhost:3000/.harness/checks/orphan-lines.js'); run()
// Semantic breaks (phrase split across lines) still need a human look: the output lists every line so they can be read.
// Covers headings and body text (.heading, .txt). Pass { body: false } to check headings only.
export function run(doc = document, { body = true } = {}) {
   const lines = (el) => {
      const r = doc.createRange(), words = [];
      const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) {
         const re = /\S+/g; let m;
         while ((m = re.exec(n.data))) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); words.push({ w: m[0], top: Math.round(r.getBoundingClientRect().top) }); }
      }
      const out = [];
      words.forEach(({ w, top }) => { const last = out[out.length - 1]; if (last && Math.abs(last.top - top) < 4) last.t += ' ' + w; else out.push({ top, t: w }); });
      return out.map((l) => l.t);
   };
   return [...doc.querySelectorAll(body ? '.main-inner .heading, .main-inner .txt' : '.main-inner .heading')].filter((h) => h.getBoundingClientRect().width > 0).map((h) => {
      const ls = lines(h);
      return { section: h.closest('section')?.classList[0], orphan: ls.length > 1 && ls[ls.length - 1].split(' ').length === 1, lines: ls };
   }).filter((x) => x.lines.length > 1);
}
