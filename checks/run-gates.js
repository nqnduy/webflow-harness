// Chạy gộp các gate đo được trong trình duyệt cho trang đang mở, ở viewport hiện tại, rồi so với mốc lần trước.
//   gate 3  text-component + nested-class + bodyClass (HTML live của trang)
//   gate 4  orphan-lines (tiêu đề + chữ)
//   gate 6  section-audit (tràn ngang, lấn section sau)
//   gate 9  stuck-elements (cần đã cuộn hết trang, tab ở mặt trước)
// Dùng (trên <slug>?dev, đã cuộn hết trang):
//   const {runGates}=await import('http://localhost:3000/.harness/checks/run-gates.js?'+Date.now());
//   await runGates({ allow: '<textComponentAllow>', harness: '<commit SessionStart báo>' })
// Trả { key, valid, summary, regressions, details }. valid = false (rAF bị chặn, tab ở nền) → không lưu, đo lại.
// Kết quả chấp nhận được → lưu nguyên object vào
// <project>/.harness/baselines/<key>.json (Write) để lần sau so; regressions = gate có số lỗi tăng so với mốc.
// ponytail: so theo số lượng, không so từng phần tử; cần chi tiết thì xem details.
const base = 'http://localhost:3000/.harness/checks/';
const load = (f) => import(`${base}${f}?${Date.now()}`);

export async function runGates({ allow = '', harness = '', slug = location.pathname, baseline = true } = {}) {
   const width = innerWidth;
   const key = `${slug.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home'}@${width >= 992 ? 'desktop' : width >= 768 ? 'tablet' : 'mobile'}`;
   const live = new DOMParser().parseFromString(await (await fetch(slug, { cache: 'no-store' })).text(), 'text/html');
   const [tc, nc, ol, sa, se] = await Promise.all(['text-component.js', 'nested-class.js', 'orphan-lines.js', 'section-audit.js', 'stuck-elements.js'].map(load));

   const stuck = await se.run(document);
   const details = {
      bodyClass: live.body.classList.contains('body') ? [] : [`<body class="${live.body.className}">: thiếu class body (rules §4)`],
      textComponent: tc.audit(live, { allow }),
      nestedClass: nc.audit(live),
      orphans: ol.run(document).filter((x) => x.orphan).map((x) => `${x.section}: ${x.lines.join(' | ')}`),
      overflow: sa.audit(document).filter((s) => s.overflowX?.length || s.spill?.length).map((s) => ({ section: s.section, overflowX: s.overflowX, spill: s.spill })),
      stuck: stuck.error ? [`ERROR ${stuck.error}`] : stuck.stuck,
   };
   const summary = Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v.length]));

   let regressions = null;
   if (baseline) {
      const r = await fetch(`http://localhost:3000/.harness/baselines/${key}.json`, { cache: 'no-store' }).catch(() => null);
      const prev = r?.ok ? await r.json().catch(() => null) : null;
      regressions = prev?.summary
         ? Object.entries(summary).filter(([k, n]) => n > (prev.summary[k] ?? 0)).map(([k, n]) => `${k}: ${prev.summary[k] ?? 0} → ${n}`)
         : 'chưa có mốc (lưu kết quả này làm mốc nếu đạt)';
      if (Array.isArray(regressions) && prev.harness && harness && prev.harness !== harness) regressions.push(`(mốc đo với harness ${prev.harness}, giờ ${harness}: check đổi có thể làm số đổi)`);
   }
   return { key, valid: !stuck.error, width, harness, at: new Date().toISOString().slice(0, 10), summary, regressions, details };
}
