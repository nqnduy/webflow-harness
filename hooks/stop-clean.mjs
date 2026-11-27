#!/usr/bin/env node
// Stop hook = gate 13 tự động (rules §13): trước khi agent dừng, tìm file tạm / log debug do task sinh ra trong repo.
// Có → chặn dừng một lần với danh sách (agent dọn hoặc nêu lý do giữ). stop_hook_active → cho dừng, tránh lặp.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
if (input.stop_hook_active) process.exit(0);
const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const found = [];

// 1. File trong repo (kể cả chưa track, bỏ qua file bị ignore) có dạng file tạm.
const TEMP = /(\.(bak|orig|tmp|rej)$|(^|\/)_t\.[a-z]+$|(^|\/)(spec|spec-[\w-]+)\.json$|(^|\/)(ref|ref-[\w-]+)\.png$|(^|\/)(progress|placeholders|survey)\.md$|^design\/figma[\w.-]*\.jsonl?$|^design\/changes\/)/;
try {
   const out = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: dir, encoding: 'utf8' });
   out.split('\n').filter(Boolean).forEach((l) => { const f = l.slice(3).split(' -> ').pop(); if (TEMP.test(f)) found.push(f); });
} catch { /* không phải repo git */ }

// 2. Log debug tạm trong src/.
const scan = (d) => {
   let names = [];
   try { names = readdirSync(d); } catch { return; }
   for (const n of names) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { scan(p); continue; }
      if (!/\.(m?js|ts)$/.test(n)) continue;
      readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
         if (/__dbg\b|^\s*debugger;?\s*$/.test(line)) found.push(`${p.slice(dir.length + 1)}:${i + 1}`);
      });
   }
};
scan(join(dir, 'src'));

if (found.length) {
   process.stdout.write(JSON.stringify({
      decision: 'block',
      reason: `Gate 13 (rules §13): còn file tạm / log debug do task sinh ra:\n- ${found.slice(0, 20).join('\n- ')}\nDọn đi, hoặc ghi lý do giữ trong báo cáo rồi dừng.`,
   }));
}
process.exit(0);
