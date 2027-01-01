/** @jest-environment node */
// Brand guard (ADR-12): the repo itself must pass, and a planted old name must
// fail. The guard runs as a child process, exactly as CI and `npm run brand:check`
// run it. Old names are built at runtime so this file never trips the guard.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const GUARD = path.join(REPO_ROOT, 'scripts', 'brand-guard.mjs');
const OLD_NAME = 'Kel' + 'ova';
const OTHER_OLD_NAME = 'Vig' + 'il';

function runGuard(args: string[], cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [GUARD, ...args], { cwd, encoding: 'utf8' });
}

function plantRepo(files: Record<string, string>, dirs: string[]): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'brand-guard-'));
  dirs.push(dir); // tracked before git runs, so a failure still cleans up
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), content);
  }
  execFileSync('git', ['init', '-q'], { cwd: dir });
  execFileSync('git', ['add', '-A'], { cwd: dir });
  return dir;
}

describe('brand guard', () => {
  const dirs: string[] = [];
  afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

  function planted(files: Record<string, string>) {
    const dir = plantRepo(files, dirs);
    return runGuard(['--root', dir]);
  }

  it('passes on this repo', () => {
    expect(() => execFileSync(process.execPath, [GUARD], { cwd: REPO_ROOT, stdio: 'pipe' })).not.toThrow();
  });

  it('fails on a planted old name', () => {
    const res = planted({ 'notes.md': `Welcome to ${OLD_NAME}.\n` });
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('notes.md:1');
  });

  it('still fails when an allowed term shares a line with a second, unallowed old name', () => {
    const allowed = `legacy-${OLD_NAME.toLowerCase()}-key`;
    const res = planted({
      'brand-guard.allow.json': JSON.stringify({ terms: [{ match: allowed, reason: 'test shim' }] }),
      'shim.ts': `const k = '${allowed}'; // ${OTHER_OLD_NAME}\n`,
    });
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('shim.ts:1');
  });

  it('fails on an allow entry that suppresses nothing', () => {
    const res = planted({
      'brand-guard.allow.json': JSON.stringify({ terms: [{ match: `unused-${OLD_NAME}`, reason: 'never matches' }] }),
      'clean.md': 'DoveWatch only.\n',
    });
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('unused term entry');
  });

  // Registered-mark spellings are built from parts too, so this file stays clean.
  it.each([
    ['upper case with the symbol', 'DOVEWATCH\u00ae'],
    ['the HTML entity', 'DoveWatch &' + 'reg;'],
    ['the (R) spelling', 'DoveWatch (' + 'R)'],
  ])('fails on a registered mark: %s', (_label, text) => {
    const res = planted({ 'page.md': `${text} for funeral homes.\n` });
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('page.md:1');
  });

  it('passes on the trademark symbol', () => {
    const res = planted({ 'page.md': 'DoveWatch\u2122 for funeral homes.\n' });
    expect(res.status).toBe(0);
  });

  it('suppresses a path glob at any depth (including none), but not a look-alike name', () => {
    const allow = JSON.stringify({ paths: [{ glob: 'docs/**/plan.md', reason: 'dated record' }] });
    const covered = planted({
      'brand-guard.allow.json': allow,
      'docs/plan.md': `${OLD_NAME}\n`,
      'docs/a/plan.md': `${OLD_NAME}\n`,
    });
    expect(covered.status).toBe(0);

    const lookAlike = planted({
      'brand-guard.allow.json': allow,
      'docs/plan.md': `${OLD_NAME}\n`,
      'docs/myplan.md': `${OLD_NAME}\n`,
    });
    expect(lookAlike.status).not.toBe(0);
    expect(lookAlike.stderr).toContain('docs/myplan.md:1');
    expect(lookAlike.stderr).not.toContain('docs/plan.md:1');
  });

  it('treats an allow entry without a reason as a config error', () => {
    const res = planted({
      'brand-guard.allow.json': JSON.stringify({ terms: [{ match: OLD_NAME }] }),
      'notes.md': `${OLD_NAME}\n`,
    });
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('needs "match" and "reason"');
  });
});
