#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

import { deploy, exists, inspect } from './skill-state.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const update = args[0] === 'update';
if (update) args.shift();
if (args.length && (args.length !== 2 || args[0] !== '--skills-dir' || !args[1])) {
  throw new Error('Usage: aurea-install [update] [--skills-dir directory]');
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
  { repo: 'imskyleen/animate-ui', rev: 'a8782891b34d92d9fdfbbecfb5f3ae735d84644b', files: paths(['animate-ui']) },
  { repo: 'emilkowalski/skills', rev: 'cdc447ac47ade70daa931b5134a56f9ba0b26e95', files: paths(emil) },
  { repo: 'heydamir/unslop', rev: '8091f22aaf303843caf45528541f746b4767e3de', files: paths(['unslop']) },
  { repo: 'Nutlope/hallmark', rev: '04977e15f3dfd6ee4b74c887dac3eb52665d6c92', files: paths(['hallmark']) },
  { repo: 'Leonxlnx/taste-skill', rev: '952435f63acece7d2fcb4b4d3c1786c1c43603e0', files: { 'design-taste-frontend': 'skills/taste-skill' } },
  { repo: 'pbakaus/impeccable', rev: 'e8bb44356318379e054dc61c46b1340060945d4f', files: { impeccable: '.agents/skills/impeccable' } },
  ...Object.keys(designHow).map(name => ({ archive: name, files: { [name]: '.' } })),
];

const registry = 'https://design.how/.well-known/agent-skills/';
let index;
async function latestArchive(name) {
  if (!index) {
    const response = await fetch(registry + 'index.json');
    if (!response.ok) throw new Error('design.how index HTTP ' + response.status);
    index = (await response.json()).skills;
  }
  const entry = index.find(item => item.name === name && item.type === 'archive');
  if (!entry || !/^sha256:[a-f0-9]{64}$/.test(entry.digest)) throw new Error('Missing trusted archive digest for ' + name);
  const url = new URL(entry.url, registry);
  if (url.origin !== new URL(registry).origin) throw new Error('Unexpected archive origin');
  return {url, digest: entry.digest.slice(7)};
}

async function source(group, dir, pending) {
  if (group.repo) {
    const git = args => execFileSync('git', ['-C', dir, ...args], {stdio: 'inherit'});
    git(['init', '-q']);
    git(['fetch', '-q', '--depth=1', 'https://github.com/' + group.repo + '.git', update ? 'HEAD' : group.rev]);
    git(['checkout', '-q', 'FETCH_HEAD', '--', ...pending.map(item => item.relative)]);
  } else if (group.archive) {
    const name = group.archive;
    const {url, digest} = update ? await latestArchive(name) : {url: registry + name + '.tar.gz', digest: designHow[name]};
    const response = await fetch(url);
    if (!response.ok) throw new Error(name + ' HTTP ' + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(bytes).digest('hex') !== digest) throw new Error(name + ' archive checksum changed');
    execFileSync('tar', ['-xz', '-C', dir, '-f', '-'], {input: bytes});
  } else {
    return root;
  }
  return dir;
}

const legacy = JSON.parse(fs.readFileSync(new URL('legacy-baselines.json', import.meta.url)));
const counts = new Map();
function report(status, name, detail) {
  counts.set(status, (counts.get(status) || 0) + 1);
  console.log(status + ' ' + name + (detail ? ' (' + detail + ')' : ''));
}

async function install() {
  fs.mkdirSync(target, {recursive: true});
  const lock = path.join(target, '.aurea-installer.lock');
  fs.mkdirSync(lock); // Exclusive across install and update processes sharing this target.
  try {
    for (const group of groups) {
      const pending = [];
      for (const [name, relative] of Object.entries(group.files)) {
        const matches = roots.map(dir => path.join(dir, name)).filter(dir => exists(dir) || exists(dir + '.aurea-previous'));
        const dest = matches[0] || path.join(target, name);
        if (matches.length > 1) { report('preserved', name, 'multiple installations'); continue; }
        if (exists(dest + '.aurea-previous')) {
          if (exists(dest)) { report('preserved', name, 'inspect backup at ' + dest + '.aurea-previous'); continue; }
          fs.renameSync(dest + '.aurea-previous', dest);
        }
        if (!update && exists(dest)) { report('skipped', name); continue; }
        let before;
        try {
          before = inspect(dest);
          if (before.digest && !fs.existsSync(path.join(dest, 'SKILL.md'))) throw new Error('incomplete installation');
        } catch (error) { report('preserved', name, error.message); continue; }
        if (before.baseline && before.digest !== before.baseline) { report('preserved', name, 'local changes'); continue; }
        pending.push({name, relative, dest, before});
      }
      if (!pending.length) continue;
      const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'aurea-src-'));
      try {
        const base = await source(group, temp, pending);
        for (const {name, relative, dest, before} of pending) {
          const status = deploy(path.join(base, relative), dest, before, legacy[name]);
          report(status, name, status === 'preserved' ? 'local changes or unrecognized baseline' : '');
        }
      } catch (error) {
        console.error('Failed ' + (group.repo || group.archive || 'Aurea') + ': ' + error.message);
        process.exitCode = 1;
      } finally { fs.rmSync(temp, {recursive: true, force: true}); }
    }
    console.log([...counts].map(([key, n]) => key + ': ' + n).join(', '));
  } finally { fs.rmdirSync(lock); }
}
install().catch(error => { console.error(error.message); process.exitCode = 1; });
