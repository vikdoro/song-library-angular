// Artwork for milestone 1, feature 7 "Entry rendering".
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/entry-assets.test.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'public', 'notation');

// sha256 of the old app's src/assets/notation/*.svg: the files are copied byte for byte.
const NOTATION = new Map([
  ['dotted-eighth.svg', '6571073c4f7cc66e2e0422e44a0ff892b4b51cdd480ca446ae5b4ebff6dff84a'],
  ['dotted-fourth-rest.svg', '1fa6b86425f015ebdcc9f30e582f3373d692a48d9b1217e622d468eae8ad53a9'],
  ['dotted-fourth.svg', '6d334bbc62cb0ad302ca22cae76e7c6e1a85ecebf2ad88a6d652c0c127e5f843'],
  ['dotted-half-rest.svg', '6cae9267e8049fba0c34ceb5ea145e4939e0027718f7cf8dd4d51bdf0dd4adcb'],
  ['dotted-half.svg', 'd1592fbc1312825945936183fa381093f375b8338e8e9ec61966ccb93be37c7b'],
  ['eighth-rest.svg', '09975ff2cead1b43b1c019a89859f669cdf12b75f5794ed614f4da9b8ea5ce43'],
  ['eighth.svg', '1f45219093b6c3eb65dc6b47547803037b17f4bfc8c62c8b6f68c36028d6bb8a'],
  ['fourth-rest.svg', 'ff691b87add12885f125a08fe718f4f84422e4e4f14ab9d339604e230683b9f5'],
  ['fourth.svg', '91c2eb36c4ac2d60abba1fd6b9b9f03f119599f9ec1e2ae00af2852e4713c535'],
  ['full.svg', '001485e533d08d8169cfbb100a0ff409eab6c301e19c2dbcf6de871900e650da'],
  ['half-rest.svg', '465d320da88a1e2a6dcdbc1f857b113e26292a1e98a621a14a4cc8511def417d'],
  ['half.svg', '7f69b9c791d5b56cc3665a2673efa2fa329946f712f053a10ec3eb6191a71584'],
  ['sixteenth.svg', '5ce60c0772b82ebe91daddce58b31d3ac24bb38a2044085162bfb1b32a865dc7'],
]);

test('public/notation holds exactly the 13 notation SVGs, byte-identical to the old app', () => {
  assert.ok(existsSync(dir), 'public/notation is missing');
  assert.deepEqual(readdirSync(dir).sort(), [...NOTATION.keys()].sort());
  for (const [file, sha] of NOTATION) {
    const hash = createHash('sha256')
      .update(readFileSync(join(dir, file)))
      .digest('hex');
    assert.equal(hash, sha, `${file} differs from the old app's copy`);
  }
});

test('the unused old artwork is not copied', () => {
  assert.ok(!existsSync(join(root, 'public', 'notes')), 'public/notes: the note SVGs are not used');
  assert.ok(!existsSync(join(root, 'public', 'notation', 'dotted-half.png')));
});
