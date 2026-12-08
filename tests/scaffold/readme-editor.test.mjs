// Milestone 2, feature 15 "Parity check and release": the README describes the editor.
// Spec: docs/milestones/02-editor/15-parity-check-and-release.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');

/** The text of the `## <title>` section, up to the next `## ` heading. */
function section(title) {
  const start = readme.indexOf(`\n## ${title}\n`);
  if (start < 0) return null;
  const rest = readme.slice(start + 1);
  const next = rest.indexOf('\n## ', 1);
  return next < 0 ? rest : rest.slice(0, next);
}

test('README has a "Using the app" section between the intro and "Requirements"', () => {
  const using = readme.indexOf('\n## Using the app\n');
  const requirements = readme.indexOf('\n## Requirements\n');
  assert.ok(using > 0, 'no "## Using the app" heading');
  assert.ok(requirements > using, '"## Using the app" must come before "## Requirements"');
});

test('"Using the app" describes the editor as the app shows it', () => {
  const text = section('Using the app') ?? '';
  for (const phrase of [
    'Edit',
    'Save',
    'Unsaved changes',
    'Reset to original',
    'Edited',
    '+ New song',
    'Delete song',
    'this browser',
    'Done',
  ]) {
    assert.ok(text.includes(phrase), `"Using the app" does not mention "${phrase}"`);
  }
});

test('"Using the app" says nothing is sent to a server', () => {
  const text = section('Using the app') ?? '';
  assert.match(text, /not sent (to )?any(where| server)|never leave/i);
});
