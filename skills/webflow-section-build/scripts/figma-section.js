const S = await figma.getNodeByIdAsync('__ID__');
if (!S) return ['node not found: __ID__'];
const SB = S.absoluteBoundingBox, L = [], vc = {};
const r = v => Math.round(v * 10) / 10;
const hex = c => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
async function vname(id) { if (!(id in vc)) vc[id] = (await figma.variables.getVariableByIdAsync(id))?.name || id; return vc[id]; }
async function paints(ps) {
  if (!Array.isArray(ps)) return '';
  const o = [];
  for (const p of ps) {
    if (p.visible === false) continue;
    if (p.type === 'SOLID') {
      const v = p.boundVariables?.color?.id;
      o.push(hex(p.color) + (p.opacity < 1 ? '@' + r(p.opacity) : '') + (v ? '{' + await vname(v) + '}' : ''));
    } else o.push(p.type);
  }
  return o.join(',');
}
const MB = SB.width < 600, PAD = MB ? 16 : 60, G = 16, N = MB ? 4 : 16, STEP = (SB.width - 2 * PAD - (N - 1) * G) / N + G;
const cols = (x, w) => {
  if (x <= 1 && w >= SB.width - 1) return 'tràn mép → grid-column 1 / -1 (hoặc con của section nếu phủ cả padding section)';
  const a = Math.round((x - PAD) / STEP) + 1, b = Math.round((x + w - PAD + G) / STEP);
  return `figmaCol ${a}-${b}/${N} → grid-column ${a + 1} / ${b >= N ? -2 : b + 2}`;
};
async function line(n, d, base, box = SB) {
  const b = n.absoluteBoundingBox || { x: 0, y: 0, width: 0, height: 0 };
  const x = r(b.x - base.x), y = r(b.y - base.y);
  const f = [];
  if (n.visible === false) f.push('HIDDEN');
  if (n.isMask) f.push('MASK');
  const rot = r(n.rotation || 0);
  if (rot) {
    const pb = n.parent?.absoluteBoundingBox || base, cx = b.x + b.width / 2 - pb.x, cy = b.y + b.height / 2 - pb.y;
    f.push(`ROT ${rot}° real ${r(n.width)}x${r(n.height)} → css width ${r(n.width / pb.width * 100)}% aspect ${r(n.width)} / ${r(n.height)} left ${r((cx - n.width / 2) / pb.width * 100)}% top ${r((cy - n.height / 2) / pb.height * 100)}% rotate(${-rot}deg) (cha "${n.parent?.name}" ${r(pb.width)}x${r(pb.height)})`);
  }
  if (b.x < box.x - 1 || b.y < box.y - 1 || b.x + b.width > box.x + box.width + 1 || b.y + b.height > box.y + box.height + 1) f.push('OVERFLOW');
  if (n.opacity !== undefined && n.opacity < 1) f.push('op ' + r(n.opacity));
  if (n.blendMode && !['PASS_THROUGH', 'NORMAL'].includes(n.blendMode)) f.push('blend ' + n.blendMode);
  let s = `${'  '.repeat(d)}${n.type} "${n.name}" ${n.id} @${x},${y} ${r(b.width)}x${r(b.height)}`;
  const fl = await paints(n.fills); if (fl) s += ` fill ${fl}`;
  const st = await paints(n.strokes); if (st) s += ` stroke ${st}/${typeof n.strokeWeight === 'number' ? n.strokeWeight : 'mixed'}`;
  if (typeof n.cornerRadius === 'number' && n.cornerRadius) s += ` radius ${n.cornerRadius}`;
  if (n.layoutMode && n.layoutMode !== 'NONE') s += ` AL ${n.layoutMode} gap ${n.itemSpacing} pad ${n.paddingTop},${n.paddingRight},${n.paddingBottom},${n.paddingLeft} align ${n.primaryAxisAlignItems}/${n.counterAxisAlignItems}`;
  if (n.layoutSizingHorizontal) s += ` size ${n.layoutSizingHorizontal}/${n.layoutSizingVertical}`;
  if (n.type === 'TEXT') {
    const fn = typeof n.fontName === 'symbol' ? 'mixed' : `${n.fontName.family} ${n.fontName.style}`;
    const fs = typeof n.fontSize === 'symbol' ? 'mixed' : n.fontSize;
    const lh = typeof n.lineHeight === 'symbol' ? 'mixed' : (n.lineHeight.unit === 'AUTO' ? 'auto' : r(n.lineHeight.value) + (n.lineHeight.unit === 'PERCENT' ? '%' : 'px'));
    const ls = typeof n.letterSpacing === 'symbol' ? 'mixed' : r(n.letterSpacing.value) + (n.letterSpacing.unit === 'PERCENT' ? '%' : 'px');
    s += ` | ${fn} ${fs}/${lh} ls ${ls} | "${n.characters.replace(/\s+/g, ' ').slice(0, 70)}"`;
  }
  if (n.type === 'INSTANCE') {
    const mc = await n.getMainComponentAsync();
    const nm = mc ? (mc.parent?.type === 'COMPONENT_SET' ? mc.parent.name : mc.name) : '?';
    const props = Object.entries(n.componentProperties || {}).map(([k, v]) => `${k.split('#')[0]}=${typeof v.value === 'string' ? v.value.slice(0, 40) : v.value}`).join('; ');
    s += ` [component ${nm}${props ? ': ' + props : ''}]`;
  }
  if (f.length) s += '  ⚑ ' + f.join(' | ');
  return s;
}
let count = 0;
async function walk(n, d, base, box = SB) {
  for (const c of n.children || []) {
    if (++count > 500) { L.push('… cắt ở 500 lớp'); return; }
    L.push(await line(c, d, base, box));
    if (c.type !== 'INSTANCE' || d < 1) await walk(c, d + 1, base, box);
  }
}
L.push(`SECTION "${S.name}" ${S.id} ${r(SB.width)}x${r(SB.height)} fill ${await paints(S.fills)}${S.layoutMode && S.layoutMode !== 'NONE' ? ` AL ${S.layoutMode} pad ${S.paddingTop},${S.paddingRight},${S.paddingBottom},${S.paddingLeft} gap ${S.itemSpacing}` : ''}`);
L.push(`== Khối cấp 1 → cột lưới (${MB ? 'mobile 393, 4 cột' : '1920, 16 cột'}) ==`);
for (const c of S.children || []) { const b = c.absoluteBoundingBox; if (b) L.push(`  "${c.name}" ${c.id} x${r(b.x - SB.x)} y${r(b.y - SB.y)} w${r(b.width)} h${r(b.height)}  ${cols(b.x - SB.x, b.width)}  top ${r(b.y - SB.y)} / bottom-gap ${r(SB.y + SB.height - b.y - b.height)}`); }
L.push('== Cây lớp (toạ độ so với section; ⚑ = cần chú ý) ==');
await walk(S, 1, SB);
const P = S.parent, i = P?.children?.indexOf(S) ?? -1;
for (const [lab, sib] of [['TRƯỚC', P?.children?.[i - 1]], ['SAU', P?.children?.[i + 1]]]) {
  if (!sib?.absoluteBoundingBox) continue;
  const B = sib.absoluteBoundingBox; const near = [];
  for (const c of sib.children || []) {
    const b = c.absoluteBoundingBox; if (!b) continue;
    const ok = lab === 'TRƯỚC' ? b.y + b.height >= B.y + B.height - 160 : b.y <= B.y + 160;
    if (ok && b.width >= B.width * 0.8 && b.height <= 160) near.push(c);
  }
  L.push(`== Ranh giới section ${lab}: "${sib.name}" ${sib.id} fill ${await paints(sib.fills)} — lớp rộng ≥80% frame, cao ≤160, trong 160px sát ranh giới (dải chéo/nền chuyển tiếp) ==`);
  if (!near.length) L.push('  (không có)');
  for (const c of near) { L.push(await line(c, 1, B, B)); await walk(c, 2, B, B); }
}
return L;
