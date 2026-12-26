#!/usr/bin/env node
// Brand guard (ADR-12): fails when an old product name, or a premature ®,
// appears in any file git does not ignore. Every allowed exception lives in
// brand-guard.allow.json with a reason. The same file is used in every repo.
//
// Usage: node scripts/brand-guard.mjs [--root <dir>] [--pdf]
// Scans tracked files plus new files not yet added (anything git does not ignore).
//   --root  repo to scan (default: the git top level of the current directory)
//   --pdf   also extract text from tracked PDFs with pdftotext (fails if missing)
//
// Config: { "paths": [{ "glob", "reason" }], "terms": [{ "match", "reason" }] }
//   paths  files whose hits are accepted (glob: ** any depth, * one segment, ? one char)
//   terms  exact, case-sensitive substrings that are accepted wherever they appear.
//          The substring is removed from the line and the rest is re-tested, so an
//          allowed name never hides a second, unallowed one on the same line.
// An entry that suppresses nothing is reported as unused and fails the check.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Built from parts so this file never matches itself.
const OLD_NAMES = new RegExp(['kel', 'ova|vig', 'il(?!an)'].join(''), 'i');
// Any spelling of the name followed by a registered-mark sign (®, &reg;, &#174;, &#xAE; or (R)),
// also when markup such as <sup> sits between them.
const REGISTERED = new RegExp(
  ['dove\\s?', 'watch\\s?(?:<[^>]+>\\s*)*(?:\u00ae|&reg;|&#0*174;|&#x0*ae;|\\(R\\))'].join(''),
  'i',
);
const CONFIG_NAME = 'brand-guard.allow.json';

function parseArgs(argv) {
  const out = { root: undefined, pdf: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') out.root = argv[(i += 1)];
    else if (argv[i] === '--pdf') out.pdf = true;
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return out;
}

function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      i += 1;
      if (glob[i + 1] === '/') {
        re += '(?:.*/)?'; // "**/" = zero or more whole directories
        i += 1;
      } else {
        re += '.*';
      }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

function hasHit(text) {
  return OLD_NAMES.test(text) || REGISTERED.test(text);
}

function loadConfig(root, errors) {
  const file = path.join(root, CONFIG_NAME);
  if (!existsSync(file)) return { paths: [], terms: [] };
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    errors.push(`${CONFIG_NAME}: invalid JSON (${err.message})`);
    return { paths: [], terms: [] };
  }
  const paths = (raw.paths ?? []).map((e, i) => {
    if (!e.glob || !e.reason?.trim()) errors.push(`${CONFIG_NAME}: paths[${i}] needs "glob" and "reason"`);
    return { ...e, re: globToRegExp(e.glob ?? ''), used: false };
  });
  const terms = (raw.terms ?? []).map((e, i) => {
    if (!e.match || !e.reason?.trim()) errors.push(`${CONFIG_NAME}: terms[${i}] needs "match" and "reason"`);
    if (e.match && !hasHit(e.match)) errors.push(`${CONFIG_NAME}: terms[${i}] "${e.match}" contains no old name, so it can never be used`);
    return { ...e, used: false };
  });
  // Longest first, so a longer allowed name is removed before a shorter one inside it.
  terms.sort((a, b) => (b.match?.length ?? 0) - (a.match?.length ?? 0));
  return { paths, terms };
}

function pdfText(file) {
  return execFileSync('pdftotext', ['-q', file, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function hasPdftotext() {
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export function scan({ root, pdf = false }) {
  const errors = [];
  const hits = [];
  const config = loadConfig(root, errors);
  const files = execFileSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
    .split('\0')
    .filter(Boolean);
  const pdfAvailable = pdf ? hasPdftotext() : false;
  if (pdf && !pdfAvailable && files.some((f) => f.toLowerCase().endsWith('.pdf'))) {
    errors.push('--pdf was given but pdftotext is not installed (install poppler / poppler-utils)');
  }

  for (const rel of files) {
    if (rel === CONFIG_NAME) continue;
    const abs = path.join(root, rel);
    let text;
    try {
      const buf = readFileSync(abs);
      const isBinary = buf.subarray(0, 8000).includes(0);
      if (isBinary || rel.toLowerCase().endsWith('.pdf')) {
        if (!(rel.toLowerCase().endsWith('.pdf') && pdfAvailable)) continue;
        text = pdfText(abs);
      } else {
        text = buf.toString('utf8');
      }
    } catch (err) {
      if (err?.code === 'ENOENT' || err?.code === 'EISDIR') continue; // deleted in the working tree, a directory link
      errors.push(`${rel}: could not be read (${err?.code ?? err?.message})`);
      continue;
    }
    if (!hasHit(text)) continue;

    const pathEntries = config.paths.filter((p) => p.re.test(rel));
    for (const p of pathEntries) p.used = true;

    text.split(/\r?\n/).forEach((line, i) => {
      if (!hasHit(line)) return;
      let rest = line;
      for (const t of config.terms) {
        if (t.match && rest.includes(t.match)) {
          t.used = true;
          rest = rest.split(t.match).join(' ');
        }
      }
      if (pathEntries.length === 0 && hasHit(rest)) {
        hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 200)}`);
      }
    });
  }

  for (const p of config.paths) if (p.glob && !p.used) errors.push(`${CONFIG_NAME}: unused path entry "${p.glob}" (remove it)`);
  for (const t of config.terms) if (t.match && !t.used) errors.push(`${CONFIG_NAME}: unused term entry "${t.match}" (remove it)`);
  return { hits, errors };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(
    args.root ?? execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim(),
  );
  const { hits, errors } = scan({ root, pdf: args.pdf });
  for (const h of hits) console.error(`old name: ${h}`);
  for (const e of errors) console.error(`config: ${e}`);
  if (hits.length || errors.length) {
    console.error(
      `\nbrand-guard: ${hits.length} hit(s), ${errors.length} config problem(s). ` +
        'Use "DoveWatch", or add a reasoned entry to brand-guard.allow.json (see ADR-12).',
    );
    process.exit(1);
  }
  console.log('brand-guard: clean');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('brand-guard.mjs')) {
  main();
}
