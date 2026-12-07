// Public-repo checks before the first push, milestone 1, feature 9 "Parity check and release".
// Spec: docs/milestones/01-song-list-and-score-viewer/09-parity-check-and-release.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/release.test.mjs)
// "Files" are the ones git would publish: tracked plus untracked-but-not-ignored.
// "History" is every commit reachable from HEAD (what `git push origin main` publishes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const files = git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
  .split('\0')
  .filter(Boolean);
const THIS_FILE = 'tests/scaffold/release.test.mjs';
const isText = (p) => !/\.(png|ico|jpe?g|gif|webp|woff2?|mid|midi|pdf)$/i.test(p);

// Built from parts so this file does not match itself.
const HOME_PATH = new RegExp(
  ['/Users/[^/\\s`\'"]+/', '/home/[^/\\s`\'"]+/', '/private/tmp/', '/var/folders/'].join('|'),
);
const OLD_REPO_PATH = new RegExp(['~/dev/', 'dev/song-library(?!-angular)'].join('|'));
const PRIVATE_FILE =
  /(^|\/)(\.env(\..+)?|\.dev\.vars)$|(^|\/)(\.wrangler|dist|node_modules|\.angular)\/|\.midi?$/i;

test('no file holds an absolute local path (home folders, temp folders)', () => {
  const offenders = files
    .filter((p) => p !== THIS_FILE && isText(p))
    .flatMap((p) =>
      readFileSync(join(root, p), 'utf8')
        .split('\n')
        .flatMap((line, i) => (HOME_PATH.test(line) ? [`${p}:${i + 1}`] : [])),
    );
  assert.deepEqual(offenders, []);
});

test('only docs/ may name the private old repo or other local project folders', () => {
  const offenders = files
    .filter(
      (p) => !p.startsWith('docs/') && p !== THIS_FILE && isText(p) && p !== 'package-lock.json',
    )
    .flatMap((p) =>
      readFileSync(join(root, p), 'utf8')
        .split('\n')
        .flatMap((line, i) => (OLD_REPO_PATH.test(line) ? [`${p}:${i + 1}`] : [])),
    );
  assert.deepEqual(offenders, []);
});

test('no env file, secrets file, build output, cache or MIDI file would be published', () => {
  assert.deepEqual(
    files.filter((p) => PRIVATE_FILE.test(p)),
    [],
  );
});

test('history: no commit ever added an env file, secrets file, build output, cache or MIDI file', () => {
  const added = git('log', '--diff-filter=A', '--name-only', '--format=', 'HEAD')
    .split('\n')
    .filter(Boolean);
  assert.deepEqual([...new Set(added.filter((p) => PRIVATE_FILE.test(p)))], []);
});

test('history: no commit ever added a line with an absolute local path', () => {
  const offenders = git('log', '-p', '--format=commit %h', 'HEAD', '--', '.', `:!${THIS_FILE}`)
    .split('\n')
    .reduce(
      (acc, line) => {
        if (line.startsWith('commit ')) acc.commit = line.slice(7);
        else if (line.startsWith('+') && !line.startsWith('+++') && HOME_PATH.test(line))
          acc.hits.push(`${acc.commit}: ${line.slice(0, 120)}`);
        return acc;
      },
      { commit: '', hits: [] },
    ).hits;
  assert.deepEqual(offenders, []);
});
