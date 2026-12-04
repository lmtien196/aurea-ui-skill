import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {deploy, fingerprint, inspect} from './skill-state.mjs';

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aurea-test-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const src = path.join(dir, 'src');
  const dest = path.join(dir, 'sample');
  fs.mkdirSync(src);
  fs.writeFileSync(path.join(src, 'SKILL.md'), '---\nname: sample\n---\n');
  fs.writeFileSync(path.join(src, 'reference.md'), 'original');
  return {src, dest, run: () => deploy(src, dest, inspect(dest))};
}

test('install, upgrade and repeat', t => {
  const {src, dest, run} = fixture(t);
  assert.equal(run(), 'installed');
  fs.writeFileSync(path.join(src, 'reference.md'), 'upstream revision');
  assert.equal(run(), 'updated');
  assert.equal(fs.readFileSync(path.join(dest, 'reference.md'), 'utf8'), 'upstream revision');
  assert.equal(run(), 'current');
});

for (const change of ['edit', 'add', 'delete']) {
  test('preserve entire skill after local ' + change, t => {
    const {src, dest, run} = fixture(t);
    run();
    const ref = path.join(dest, 'reference.md');
    if (change === 'edit') fs.writeFileSync(ref, 'personal');
    if (change === 'add') fs.writeFileSync(path.join(dest, 'local.md'), 'personal');
    if (change === 'delete') fs.unlinkSync(ref);
    fs.writeFileSync(path.join(src, 'reference.md'), 'upstream revision');
    const saved = fingerprint(dest);
    assert.equal(run(), 'preserved');
    assert.equal(fingerprint(dest), saved);
  });
}

test('adopt matching legacy, preserve unknown legacy, upgrade known legacy', t => {
  const {src, dest, run} = fixture(t);
  fs.cpSync(src, dest, {recursive: true});
  const legacy = fingerprint(dest);
  fs.writeFileSync(path.join(src, 'reference.md'), 'new');
  assert.equal(run(), 'preserved');
  assert.equal(deploy(src, dest, inspect(dest), legacy), 'updated');
  fs.unlinkSync(path.join(dest, '.aurea-baseline.json'));
  assert.equal(run(), 'adopted');
});

test('preserve changes made after the initial scan', t => {
  const {src, dest, run} = fixture(t);
  run();
  const before = inspect(dest);
  fs.writeFileSync(path.join(dest, 'reference.md'), 'late edit');
  assert.equal(deploy(src, dest, before), 'preserved');
});
