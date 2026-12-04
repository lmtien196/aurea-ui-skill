import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const receipt = '.aurea-baseline.json';
export const exists = file => !!fs.lstatSync(file, {throwIfNoEntry: false});

// Include names, empty directories, exact bytes and Unix permission bits.
export function fingerprint(dir) {
  const hash = createHash('sha256');
  function visit(folder, prefix) {
    for (const name of fs.readdirSync(folder).sort()) {
      if (!prefix && name === receipt) continue;
      const file = path.join(folder, name);
      const rel = prefix + name;
      const stat = fs.lstatSync(file);
      if (name === '.git' || (!stat.isDirectory() && !stat.isFile())) {
        throw new Error('unmanaged entry: ' + rel);
      }
      const kind = stat.isDirectory() ? 'dir' : 'file';
      const mode = process.platform === 'win32' ? 0 : stat.mode & 0o777;
      const content = stat.isFile() ? createHash('sha256').update(fs.readFileSync(file)).digest('hex') : '';
      hash.update(JSON.stringify([rel, kind, mode, content]) + '\n');
      if (stat.isDirectory()) visit(file, rel + '/');
    }
  }
  if (!fs.lstatSync(dir).isDirectory()) throw new Error('linked or non-directory installation');
  visit(dir, '');
  return hash.digest('hex');
}

export function inspect(dir) {
  if (!exists(dir)) return {};
  const digest = fingerprint(dir);
  const file = path.join(dir, receipt);
  if (!exists(file)) return {digest};
  if (!fs.lstatSync(file).isFile()) throw new Error('invalid baseline file');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.version !== 1 || !/^[a-f0-9]{64}$/.test(data.digest)) throw new Error('invalid baseline');
  return {digest, baseline: data.digest};
}

export function deploy(from, dest, before, legacy) {
  const name = path.basename(dest);
  const stage = fs.mkdtempSync(path.join(path.dirname(dest), '.aurea-stage-'));
  const ready = path.join(stage, 'new');
  const previous = dest + '.aurea-previous';
  try {
    fs.cpSync(from, ready, {recursive: true, filter: file => path.basename(file) !== '.git'});
    const header = fs.readFileSync(path.join(ready, 'SKILL.md'), 'utf8').split(/^---\s*$/m)[1];
    if (!header?.split(/\r?\n/).some(line => line.trim() === 'name: ' + name)) throw new Error('Unexpected skill identity: ' + name);
    if (exists(path.join(ready, receipt))) throw new Error('Source contains a reserved baseline file');
    const next = fingerprint(ready);
    if (before.baseline && before.digest !== before.baseline) return 'preserved';
    if (before.digest && !before.baseline && before.digest !== next && before.digest !== legacy) return 'preserved';
    const now = inspect(dest);
    if (now.digest !== before.digest || now.baseline !== before.baseline) return 'preserved';
    if (now.baseline === next) return 'current';
    fs.writeFileSync(path.join(ready, receipt), JSON.stringify({version: 1, digest: next}) + '\n');
    if (before.digest === next) {
      fs.renameSync(path.join(ready, receipt), path.join(dest, receipt));
      return 'adopted';
    }
    if (exists(previous)) throw new Error('Recover previous installation at ' + previous);
    if (before.digest) fs.renameSync(dest, previous);
    try {
      if (before.digest) {
        const moved = inspect(previous);
        if (moved.digest !== before.digest || moved.baseline !== before.baseline) {
          fs.renameSync(previous, dest);
          return 'preserved';
        }
      }
      fs.renameSync(ready, dest);
    }
    catch (error) {
      if (before.digest && !exists(dest)) fs.renameSync(previous, dest);
      throw error;
    }
    if (before.digest) fs.rmSync(previous, {recursive: true, force: true});
    return before.digest ? 'updated' : 'installed';
  } finally { fs.rmSync(stage, {recursive: true, force: true}); }
}
