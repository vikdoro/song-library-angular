// Artwork and clean-up for milestone 1, feature 5 "Song list".
// Spec: docs/milestones/01-song-list-and-score-viewer/05-song-list.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/song-list-assets.test.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('public/logo-web-horizontal.png is the old 800x300 PNG logo', () => {
  const path = join(root, 'public', 'logo-web-horizontal.png');
  assert.ok(existsSync(path), 'public/logo-web-horizontal.png is missing');
  const png = readFileSync(path);
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'not a PNG file');
  assert.equal(png.readUInt32BE(16), 800, 'width');
  assert.equal(png.readUInt32BE(20), 300, 'height');
});

test('public/arrow-left.svg is an SVG', () => {
  const path = join(root, 'public', 'arrow-left.svg');
  assert.ok(existsSync(path), 'public/arrow-left.svg is missing');
  assert.match(readFileSync(path, 'utf8'), /^\s*<svg[\s>][\s\S]*<\/svg>\s*$/);
});

test('the feature 2 placeholder page is gone', () => {
  assert.ok(!existsSync(join(root, 'src', 'app', 'home-placeholder')));
  const routes = readFileSync(join(root, 'src', 'app', 'app.routes.ts'), 'utf8');
  assert.doesNotMatch(routes, /HomePlaceholder/);
});
