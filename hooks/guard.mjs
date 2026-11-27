#!/usr/bin/env node
// PreToolUse guard: biến luật chữ dễ quên thành chặn/hỏi thật (rules §1, luật project, CLAUDE.md).
// Cơ chế dùng chung; dữ liệu riêng site (trang/class được bảo vệ) đọc từ <project>/.harness/config.json → "protected".
//   deny: ghi grid-column/row/area lên class qua MCP (Designer không sửa được, §1)
//   ask : ghi vào trang/class được bảo vệ; git push; rm -rf ngoài /tmp
// Cài: .claude/settings.json của project (templates/.claude/settings.json). Test: echo '<json>' | node guard.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const { tool_name: tool = '', tool_input: ti = {}, cwd = process.cwd() } = input;
const dir = process.env.CLAUDE_PROJECT_DIR || cwd;
let prot = {};
try { prot = JSON.parse(readFileSync(join(dir, '.harness/config.json'), 'utf8')).protected || {}; } catch { }

const decide = (permissionDecision, reason) => {
   process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason: reason } }));
   process.exit(0);
};

if (tool === 'Bash') {
   const cmd = String(ti.command || '');
   if (/\bgit\s+push\b/.test(cmd)) decide('ask', 'git push: chỉ push khi anh yêu cầu rõ trong lượt này (CLAUDE.md).');
   const rm = cmd.match(/\brm\s+-[a-zA-Z]*(?:rf|fr)[a-zA-Z]*\s+([^;&|]+)/);
   if (rm && !rm[1].trim().split(/\s+/).every((p) => /^\/(private\/)?tmp\//.test(p))) decide('ask', `rm -rf ${rm[1].trim()}: xoá hẳn, không khôi phục được. Anh duyệt danh sách trước (luật xoá).`);
   process.exit(0);
}

if (!/^mcp__.+__data_/.test(tool)) process.exit(0);
const READ = /^(get_|query_|list_)/;
const actions = (ti.actions || []).flatMap((a) => Object.keys(a).filter((k) => k !== 'label').map((k) => [k, a[k]]));
const writes = actions.filter(([k]) => !READ.test(k));
// Builders không có mảng actions: mọi lệnh là ghi.
if (!writes.length && actions.length) process.exit(0);

const walk = (o, f) => { if (o && typeof o === 'object') { f(o); Object.values(o).forEach((v) => walk(v, f)); } };
const grid = [];
walk(ti, (o) => { if (typeof o.property_name === 'string' && /^grid-(column|row|area)(-start|-end)?$/.test(o.property_name)) grid.push(o.property_name); });
if (grid.length) decide('deny', `Không ghi ${[...new Set(grid)].join(', ')} lên class qua MCP: Designer không sửa được, bị #w-node đè (rules §1, §8). Đặt Grid child trong Designer (skill webflow-section-build §5).`);

const pages = Object.entries(prot.pages || {});
const hitPage = pages.find(([, id]) => id === ti.pageId);
const prefixes = prot.classPrefixes || [];
const names = [];
walk(writes.length ? writes : ti, (o) => {
   for (const k of ['style_name', 'name', 'new_name']) if (typeof o[k] === 'string') names.push(o[k]);
   for (const k of ['parent_style_names', 'style_names']) if (Array.isArray(o[k])) names.push(...o[k]);
});
const hitClass = [...new Set(names.filter((n) => prefixes.some((p) => n.startsWith(p))))];
if (hitPage || hitClass.length) {
   const what = [hitPage && `trang ${hitPage[0]}`, hitClass.length && `class ${hitClass.join(', ')}`].filter(Boolean).join(' và ');
   decide('ask', `Ghi vào ${what}: được bảo vệ trong .harness/config.json → "protected" (${prot.note || 'chỉ sửa khi anh yêu cầu đúng chỗ này'}).`);
}
process.exit(0);
