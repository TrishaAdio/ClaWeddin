/**
 * npm run deploy → builds the site and publishes dist/ to the `gh-pages` branch, which
 * GitHub Pages serves (Settings → Pages → Deploy from a branch → gh-pages / root).
 * The base path comes from site.url in wedding.config.js, e.g. https://user.github.io/repo/.
 * Uses a temporary git worktree, so your working branch is never touched, and only ever
 * fast-forwards gh-pages (no force pushes).
 */
import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = '.gh-pages';
const run = (cmd, args, cwd) => execFileSync(cmd, args, { stdio: 'inherit', cwd });
const out = (cmd, args, cwd) => execFileSync(cmd, args, { encoding: 'utf8', cwd }).trim();

if (!process.argv.includes('--no-build')) run('npm', ['run', 'build']);
if (existsSync(DIR)) run('git', ['worktree', 'remove', '--force', DIR]);

const remote = out('git', ['ls-remote', '--heads', 'origin', 'gh-pages']);
if (remote) {
  run('git', ['fetch', 'origin', 'gh-pages']);
  run('git', ['worktree', 'add', '-B', 'gh-pages', DIR, 'origin/gh-pages']);
} else {
  run('git', ['worktree', 'add', '--detach', DIR]);
  run('git', ['checkout', '--orphan', 'gh-pages'], DIR);
}

for (const f of readdirSync(DIR)) if (f !== '.git') rmSync(join(DIR, f), { recursive: true, force: true });
cpSync('dist', DIR, { recursive: true });
writeFileSync(join(DIR, '.nojekyll'), ''); // serve files as-is, no Jekyll processing

run('git', ['add', '-A'], DIR);
if (out('git', ['status', '--porcelain'], DIR)) {
  const source = out('git', ['rev-parse', '--short', 'HEAD']);
  run('git', ['commit', '-m', `Deploy site from ${source}`], DIR);
  run('git', ['push', 'origin', 'gh-pages'], DIR);
} else {
  console.log('Nothing changed since the last deploy.');
}
run('git', ['worktree', 'remove', '--force', DIR]);
console.log('✓ Published to gh-pages');
