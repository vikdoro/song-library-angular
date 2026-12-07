// Deep-link reload check against a local Cloudflare Pages preview of the production build.
// Spec: docs/milestones/01-song-list-and-score-viewer/01-scaffold-and-deploy.md
// Needs a production build first: npm run build && npm run test:scaffold
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = join(root, 'dist', 'song-library-angular', 'browser');
const wranglerBin = join(root, 'node_modules', '.bin', 'wrangler');

let proc;
let base;
let indexHtml;

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitUntilReady(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) throw new Error(`wrangler exited early with code ${proc.exitCode}`);
    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastError = new Error(`status ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`wrangler pages dev did not become ready: ${lastError?.message}`);
}

before(async () => {
  assert.ok(
    existsSync(join(outDir, 'index.html')),
    `${outDir}/index.html is missing: run "npm run build" before this test`,
  );
  assert.ok(existsSync(wranglerBin), 'wrangler is not installed: run "npm ci"');
  indexHtml = readFileSync(join(outDir, 'index.html'), 'utf8');
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(wranglerBin, ['pages', 'dev', outDir, '--port', String(port), '--ip', '127.0.0.1'], {
    cwd: root,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' },
  });
  let log = '';
  proc.stdout.on('data', (d) => {
    log += d;
  });
  proc.stderr.on('data', (d) => {
    log += d;
  });
  try {
    await waitUntilReady(`${base}/`, 90_000);
  } catch (err) {
    throw new Error(`${err.message}\n--- wrangler output ---\n${log}`);
  }
});

after(() => {
  if (proc && proc.exitCode === null) {
    try {
      process.kill(-proc.pid, 'SIGTERM');
    } catch {
      /* already gone */
    }
  }
});

test('build output has index.html and no 404.html (which would disable the SPA fallback)', () => {
  assert.ok(!existsSync(join(outDir, '404.html')));
  assert.match(indexHtml, /<app-root/);
  assert.match(indexHtml, /<title>Kalimba song library<\/title>/);
});

for (const path of [
  '/',
  '/en',
  '/hu',
  '/en/song/the%20water%20is%20wide',
  '/hu/song/a/b/c',
  '/does-not-exist',
]) {
  test(`GET ${path} serves the app shell with 200`, async () => {
    const res = await fetch(`${base}${path}`, { redirect: 'manual' });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') ?? '', /text\/html/);
    const body = await res.text();
    assert.match(body, /<app-root/);
    assert.match(body, /<title>Kalimba song library<\/title>/);
  });
}

test('the main script is served as JavaScript, not as the fallback page', async () => {
  const match = indexHtml.match(/<script[^>]+src="([^"]*main[^"]*\.js)"/);
  assert.ok(match, 'no main-*.js script tag in the built index.html');
  const res = await fetch(`${base}/${match[1].replace(/^\//, '')}`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /javascript/);
  assert.doesNotMatch(await res.text(), /<app-root/);
});
