// Evidence check: every ScrollTrigger `trigger: scopedElement(this.el, '.x')` in <project>/src/pages/*.js must exist on
// the published page. A missing trigger makes the timeline play at load, so the section never animates on scroll.
// Config: <project>/.harness/config.json → { "site": "https://x.webflow.io", "pages": { "<file in src/pages>": "/<slug>" } }
// Usage (from the project root): node ~/skills/webflow-harness/checks/trigger-selectors.mjs → missing selectors per page, exit 1 if any.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const cfgPath = join(root, '.harness/config.json');
if (!existsSync(cfgPath)) { console.error(`missing ${cfgPath}`); process.exit(2); }
const { site, pages } = JSON.parse(readFileSync(cfgPath, 'utf8'));
let missing = 0;
for (const [file, path] of Object.entries(pages)) {
   const jsPath = join(root, 'src/pages', `${file}.js`);
   if (!existsSync(jsPath)) { console.log(`${file}: no src/pages/${file}.js`); continue; }
   const src = readFileSync(jsPath, 'utf8');
   const sels = [...new Set([...src.matchAll(/trigger:\s*scopedElement\([^,]+,\s*'([^']+)'\)/g)].map((m) => m[1]))];
   const html = await (await fetch(`${site}${path}?x=${Date.now()}`)).text();
   // Class selectors only (".a" or ".a .b"): every class in the selector must appear in some class attribute.
   const classes = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
   const bad = sels.filter((s) => s.split(/[\s>]+/).some((part) => part.startsWith('.') && !classes.has(part.slice(1))));
   missing += bad.length;
   console.log(`${file}: ${bad.length ? bad.join(', ') : 'ok'}`);
}
process.exit(missing ? 1 : 0);
