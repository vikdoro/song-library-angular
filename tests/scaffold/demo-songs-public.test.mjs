// Public-repo guard for milestone 1, feature 3 "Song types and demo songs".
// Spec: docs/milestones/01-song-list-and-score-viewer/03-song-types-and-demo-songs.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/demo-songs-public.test.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const demoDir = join(root, 'src', 'app', 'music', 'demo');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const rel = (p) => relative(root, p).split(sep).join('/');

test('the demo folder holds exactly the six demo songs, the index and its spec', () => {
  const files = walk(demoDir)
    .map((p) => relative(demoDir, p).split(sep).join('/'))
    .sort();
  assert.deepEqual(files, [
    'demo-songs.spec.ts',
    'demo-songs.ts',
    'en/ode-to-joy.ts',
    'en/twinkle-twinkle-little-star.ts',
    'hu/en-elmentem-a-vasarba-felpenzzel.ts',
    'hu/mennybol-az-angyal.ts',
    'hu/tavaszi-szel-vizet-araszt-ketszolamu.ts',
    'hu/tavaszi-szel-vizet-araszt.ts',
  ]);
});

test("no shipped file mentions Beth's Notes or carries MIDI data", () => {
  const shipped = [...walk(join(root, 'src')), ...walk(join(root, 'public'))];
  for (const file of shipped) {
    assert.ok(!/\.midi?$/i.test(file), `${rel(file)}: MIDI files must not be in the repo`);
    if (!/\.(ts|js|mjs|json|html|scss|css|md|txt|svg)$/i.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    assert.ok(!/beth'?s\s*notes|bethsnotes/i.test(text), `${rel(file)} mentions Beth's Notes`);
  }
});
