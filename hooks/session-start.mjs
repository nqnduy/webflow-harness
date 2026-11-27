#!/usr/bin/env node
// SessionStart hook: máy mới chỉ cần clone harness + pull project là làm tiếp được.
//   - tự nối <project>/.harness/checks → checks/ (symlink tuyệt đối, không commit được)
//   - tự link skill vào <Claude config>/skills (link mới chỉ hiện từ session sau)
//   - báo commit harness đang dùng → ghi vào run (validation.json) và baseline gate
//   - báo việc người làm phải tự làm: npm install, harness còn sửa chưa push
// Stdout = context cho agent. Không bao giờ chặn session.
import { existsSync, lstatSync, mkdirSync, readdirSync, symlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const H = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const CFG = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
const git = (...a) => { try { return execFileSync('git', ['-C', H, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const isLink = (p) => { try { return lstatSync(p).isSymbolicLink(); } catch { return false; } };
const done = [], todo = [];

if (existsSync(join(P, '.harness')) && !existsSync(join(P, '.harness/checks'))) {
   symlinkSync(join(H, 'checks'), join(P, '.harness/checks'));
   done.push('đã nối .harness/checks → harness checks/');
}

mkdirSync(join(CFG, 'skills'), { recursive: true });
const linked = readdirSync(join(H, 'skills')).filter((n) => !existsSync(join(CFG, 'skills', n)));
linked.forEach((n) => symlinkSync(join(H, 'skills', n), join(CFG, 'skills', n)));
if (linked.length) todo.push(`đã link skill ${linked.join(', ')}: mở session mới để dùng được`);

if (existsSync(join(P, 'package.json')) && !existsSync(join(P, 'node_modules'))) todo.push('chưa có node_modules: chạy `npm install` rồi `npm run dev`');
if (H !== join(homedir(), 'skills/webflow-harness')) todo.push(`harness ở ${H}, không phải ~/skills/webflow-harness: @import trong CLAUDE.md sẽ hỏng`);
if (existsSync(join(P, '.harness/checks')) && !isLink(join(P, '.harness/checks'))) todo.push('.harness/checks là thư mục thật, không phải symlink: chạy install.sh <project>');

const rev = git('rev-parse', '--short', 'HEAD') || 'unknown';
const dirty = git('status', '--porcelain') ? '+dirty' : '';
const ahead = git('rev-list', '--count', '@{u}..HEAD');
if (dirty) todo.push('harness còn sửa chưa commit: máy khác sẽ không có (commit + push khi anh yêu cầu)');
else if (ahead && ahead !== '0') todo.push(`harness có ${ahead} commit chưa push`);

const lines = [`webflow-harness @ ${rev}${dirty}: ghi giá trị này vào run (validation.json "harness") và baseline gate (runGates({ harness }))`];
done.forEach((s) => lines.push(`✓ ${s}`));
todo.forEach((s) => lines.push(`! ${s}`));
process.stdout.write(lines.join('\n') + '\n');
