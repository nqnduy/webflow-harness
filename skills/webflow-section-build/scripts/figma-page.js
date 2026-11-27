// Quét cả trang Figma (frame trang Desktop hoặc Mobile) để lập plan trang (skill webflow-page-intake).
// Mỗi section cấp 1: tiêu đề, chiều cao, instance component (tên main component × số lần), ảnh, vector,
// khối lặp (≥3 con cùng tên → ứng viên list/CMS), phần tử form, prototype interaction (micro interaction).
// Cuối: tổng component cả trang. __ID__ được figma-page.sh thay.
const P = await figma.getNodeByIdAsync('__ID__');
if (!P) return ['node not found: __ID__'];
// Frame trang có thể bọc mọi section trong một lớp duy nhất → đi xuống tới khi có ≥2 con.
let secs = P.children;
while (secs.length === 1 && 'children' in secs[0]) secs = secs[0].children;
const out = [`PAGE "${P.name}" ${P.id} ${Math.round(P.width)}x${Math.round(P.height)} sections=${secs.length}`];
const total = {};
const FORM = /input|field|form|textarea|select|checkbox|radio|dropdown|search|email|submit/i;
for (const s of secs) {
   if (s.visible === false) { out.push(`\n# ${s.name} ${s.id} HIDDEN`); continue; }
   const all = 'findAll' in s ? s.findAll(() => true) : [];
   const heading = all.filter((n) => n.type === 'TEXT').sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0))[0];
   const comps = {};
   let img = 0, vec = 0;
   const form = new Set(), inter = new Set();
   for (const n of all) {
      if (n.type === 'INSTANCE') {
         const mc = await n.getMainComponentAsync().catch(() => null);
         const name = mc ? (mc.parent?.type === 'COMPONENT_SET' ? mc.parent.name : mc.name) : n.name;
         comps[name] = (comps[name] || 0) + 1;
      }
      if (Array.isArray(n.fills) && n.fills.some((f) => f.type === 'IMAGE' && f.visible !== false)) img++;
      if (n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION') vec++;
      if (FORM.test(n.name)) form.add(n.name);
      for (const r of n.reactions || []) inter.add(`${r.trigger?.type || '?'}${n.name ? ' @' + n.name : ''}`);
   }
   // Khối lặp: cha có ≥3 con cùng tên/cùng component.
   const repeats = [];
   for (const n of [s, ...all]) {
      if (!('children' in n) || n.children.length < 3) continue;
      const cnt = {};
      n.children.forEach((c) => { cnt[c.name] = (cnt[c.name] || 0) + 1; });
      for (const [k, v] of Object.entries(cnt)) if (v >= 3) repeats.push(`${k}×${v} in "${n.name}"`);
   }
   Object.entries(comps).forEach(([k, v]) => { total[k] = (total[k] || 0) + v; });
   out.push(`\n# ${s.name} ${s.id} h${Math.round(s.height)} :: ${heading ? JSON.stringify(heading.characters.slice(0, 60)) : '-'}`);
   if (Object.keys(comps).length) out.push(`  components: ${Object.entries(comps).map(([k, v]) => `${k}×${v}`).join(', ')}`);
   out.push(`  images ${img} · vectors ${vec}`);
   if (repeats.length) out.push(`  repeats: ${[...new Set(repeats)].slice(0, 6).join('; ')}`);
   if (form.size) out.push(`  form: ${[...form].slice(0, 8).join(', ')}`);
   if (inter.size) out.push(`  interactions: ${[...inter].slice(0, 8).join(', ')}`);
}
out.push(`\nTOTAL components: ${Object.entries(total).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', ') || '-'}`);
return out;
