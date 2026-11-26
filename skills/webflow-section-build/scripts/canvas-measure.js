// Dán vào mcp__Claude_Browser__javascript_tool (tab Designer). Sửa 2 dòng đầu.
// Đo khối trong section theo px thiết kế (1920 hoặc 393), so được thẳng với số của figma-section.sh.
const SECTION = '.pmc-who';                       // class section
const SELS = ['.pmc-who-title', '.pmc-who-list', '.pmc-who-img-wrap'];  // khối cần đo
(() => {
  const d = document.getElementById('site-iframe-next').contentDocument, W = d.defaultView;
  const s = d.querySelector(SECTION); if (!s) return 'không thấy ' + SECTION;
  s.querySelectorAll('.wf-empty').forEach(e => e.classList.remove('wf-empty')); // Designer phóng to div rỗng
  const vw = d.documentElement.clientWidth, k = (vw > 767 ? 1920 : 393) / vw, sr = s.getBoundingClientRect();
  const q = e => { const r = e.getBoundingClientRect(); return [Math.round((r.left - sr.left) * k), Math.round((r.top - sr.top) * k), Math.round(r.width * k), Math.round(r.height * k)]; };
  const out = { canvas: vw, design: vw > 767 ? 1920 : 393, section: q(s) };
  for (const sel of SELS) out[sel] = [...s.querySelectorAll(sel)].map(e => { const cs = W.getComputedStyle(e); return { box: q(e), fs: Math.round(parseFloat(cs.fontSize) * k * 10) / 10 }; });
  return JSON.stringify(out);
})()
