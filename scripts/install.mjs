#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--skills-dir' || !args[1])) {
  throw new Error('Usage: aurea-install [--skills-dir directory]');
}
const target = args.length ? path.resolve(args[1]) : path.join(os.homedir(), '.agents', 'skills');
const roots = args.length ? [target] : [target, path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'skills')];
const designHow = JSON.parse(fs.readFileSync(new URL('design-how-lock.json', import.meta.url)));
const emil = 'animate animate-expo animation-performance animation-vocabulary apple-design ask-emil ask-sonner break-ui choreograph emil-design-eng find-animation-opportunities gestures improve-animations learn-taste mobile-native pick-ui-library prototype remove-animations review-animations write-swift'.split(' ');
const paths = names => Object.fromEntries(names.map(name => [name, 'skills/' + name]));
const groups = [
  { files: { 'aurea-ui': 'skills/aurea-ui', 'threejs-lighting': 'companions/threejs-lighting', 'threejs-materials': 'companions/threejs-materials' } },
  { repo: 'benjitaylor/skills', rev: '299140fafd08df55a9c234e610c3f64af3f45531', files: { stageshow: 'stageshow' } },
  { repo: 'enesozturk/dimensional-drawing', rev: '5c457437c8c83524308aad3b7443e81adcc13153', files: paths(['dimensional-drawing', 'dimensional-drawing-motion']) },
  { repo: 'oil-oil/oil-ui', rev: 'f0febcebb4cefc11069c53bc895c11cb75960f5d', files: { 'oil-ui': '.', 'oil-motion-effect': 'skills/oil-motion-effect' } },
  { repo: 'emilkowalski/skills', rev: 'cdc447ac47ade70daa931b5134a56f9ba0b26e95', files: paths(emil) },
  { repo: 'Leonxlnx/taste-skill', rev: '952435f63acece7d2fcb4b4d3c1786c1c43603e0', files: { 'design-taste-frontend': 'skills/taste-skill' } },
  { repo: 'pbakaus/impeccable', rev: 'e8bb44356318379e054dc61c46b1340060945d4f', files: { impeccable: '.agents/skills/impeccable' } },
  ...Object.keys(designHow).map(name => ({ archive: name, files: { [name]: '.' } })),
];

function installed(name) {
  return roots.some(dir => fs.statSync(path.join(dir, name, 'SKILL.md'), {throwIfNoEntry: false})?.isFile());
}

async function source(group, dir, missing) {
  if (group.repo) {
    const git = args => execFileSync('git', ['-C', dir, ...args], {stdio: 'inherit'});
    git(['init', '-q']);
    git(['fetch', '-q', '--depth=1', 'https://github.com/' + group.repo + '.git', group.rev]);
    git(['checkout', '-q', 'FETCH_HEAD', '--', ...missing.map(([, relative]) => relative)]);
  } else if (group.archive) {
    const name = group.archive;
    const response = await fetch('https://design.how/.well-known/agent-skills/' + name + '.tar.gz');
    if (!response.ok) throw new Error(name + ' HTTP ' + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(bytes).digest('hex') !== designHow[name]) throw new Error(name + ' archive checksum changed');
    execFileSync('tar', ['-xz', '-C', dir, '-f', '-'], {input: bytes});
  } else {
    return root;
  }
  return dir;
}

async function install() {
  fs.mkdirSync(target, {recursive: true});
  let added = 0, skipped = 0;
  for (const group of groups) {
    const missing = Object.entries(group.files).filter(([name]) => {
      if (!installed(name)) return true;
      console.log('Skip ' + name);
      skipped++;
      return false;
    });
    if (!missing.length) continue;
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'aurea-src-'));
    try {
      const base = await source(group, temp, missing);
      for (const [name, relative] of missing) {
        const from = path.join(base, relative);
        const header = fs.readFileSync(path.join(from, 'SKILL.md'), 'utf8').split(/^---\s*$/m)[1];
        if (!header?.split(/\r?\n/).some(line => line.trim() === 'name: ' + name)) throw new Error('Unexpected skill identity: ' + name);
        const stage = fs.mkdtempSync(path.join(target, '.aurea-install-'));
        try {
          const ready = path.join(stage, name);
          fs.cpSync(from, ready, {recursive: true, filter: file => path.basename(file) !== '.git'});
          if (installed(name)) { skipped++; continue; }
          const dest = path.join(target, name);
          if (fs.lstatSync(dest, {throwIfNoEntry: false})) throw new Error('Existing incomplete skill at ' + dest);
          fs.renameSync(ready, dest);
          console.log('Installed ' + name);
          added++;
        } finally { fs.rmSync(stage, {recursive: true, force: true}); }
      }
    } finally { fs.rmSync(temp, {recursive: true, force: true}); }
  }
  console.log('Installed ' + added + ', skipped ' + skipped + '.');
}
install().catch(error => { console.error(error.message); process.exitCode = 1; });
