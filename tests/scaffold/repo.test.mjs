// Repo-level checks for milestone 1, feature 1 "Scaffold and deploy".
// Spec: docs/milestones/01-song-list-and-score-viewer/01-scaffold-and-deploy.md
// Run: npm run test:scaffold   (or: node --test tests/scaffold/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const OUTPUT_DIR = 'dist/song-library-angular/browser';

function mustExist(p) {
  assert.ok(existsSync(join(root, p)), `${p} is missing`);
}

test('package.json has the agreed name and scripts', () => {
  mustExist('package.json');
  const pkg = readJson('package.json');
  assert.equal(pkg.name, 'song-library-angular');
  assert.equal(pkg.private, true, 'package must be private (not published to npm)');
  const s = pkg.scripts ?? {};
  for (const name of ['build', 'lint', 'test', 'preview', 'test:scaffold']) {
    assert.ok(s[name], `script "${name}" is missing`);
  }
  assert.match(s.build, /\bng build\b/);
  assert.match(s.lint, /\bng lint\b/);
  assert.match(s.test, /\bng test\b/);
  assert.match(s.test, /--watch=false/, '"test" must not start watch mode');
  assert.match(s.preview, /\bwrangler pages dev\b/);
  assert.match(s['test:scaffold'], /node --test tests\/scaffold/);
});

test('dependencies: Angular 22, Vitest, angular-eslint, wrangler; no component library', () => {
  const pkg = readJson('package.json');
  const deps = pkg.dependencies ?? {};
  const dev = pkg.devDependencies ?? {};
  const all = { ...deps, ...dev };
  assert.match(deps['@angular/core'] ?? '', /^[\^~]?22\./, '@angular/core must be on major 22');
  assert.match(deps['@angular/router'] ?? '', /^[\^~]?22\./, '@angular/router must be on major 22');
  for (const name of [
    '@angular/cli',
    '@angular/build',
    'vitest',
    'angular-eslint',
    'eslint',
    'wrangler',
  ]) {
    assert.ok(dev[name], `devDependency "${name}" is missing`);
  }
  for (const name of [
    '@angular/material',
    '@angular/cdk',
    'primeng',
    'bootstrap',
    'tailwindcss',
    'karma',
    'jasmine-core',
    '@angular/ssr',
  ]) {
    assert.ok(!all[name], `"${name}" must not be installed in milestone 1`);
  }
});

test('package-lock.json exists so npm ci works', () => {
  mustExist('package-lock.json');
  assert.equal(readJson('package-lock.json').name, 'song-library-angular');
});

test('.nvmrc pins Node 26 for local use and the Pages build', () => {
  mustExist('.nvmrc');
  assert.match(read('.nvmrc').trim(), /^v?26(\.\d+){0,2}$/);
});

test('angular.json: one project, application builder, Vitest, angular-eslint, SCSS, no SSR', () => {
  mustExist('angular.json');
  const ng = readJson('angular.json');
  const project = ng.projects?.['song-library-angular'];
  assert.ok(project, 'project "song-library-angular" is missing');
  assert.deepEqual(Object.keys(ng.projects), ['song-library-angular']);
  const { build, test: unit, lint } = project.architect ?? {};
  assert.equal(build?.builder, '@angular/build:application');
  const out = build.options?.outputPath;
  const outBase = typeof out === 'string' ? out : out?.base;
  assert.equal(outBase, 'dist/song-library-angular');
  assert.ok(
    !build.options?.server && !build.options?.ssr && !build.options?.prerender,
    'no SSR or prerender',
  );
  assert.equal(unit?.builder, '@angular/build:unit-test');
  assert.equal(lint?.builder, '@angular-eslint/builder:lint');
  assert.equal(lint.options?.maxWarnings, 0, 'lint must fail on warnings');
  const schematicStyle = project.schematics?.['@schematics/angular:component']?.style;
  assert.equal(schematicStyle, 'scss');
  assert.equal(build.options?.inlineStyleLanguage, 'scss');
});

test('wrangler.toml points Pages at the build output', () => {
  mustExist('wrangler.toml');
  const toml = read('wrangler.toml');
  assert.match(toml, /^name\s*=\s*"song-library-angular"\s*$/m);
  assert.match(
    toml,
    new RegExp(`^pages_build_output_dir\\s*=\\s*"(\\./)?${OUTPUT_DIR}/?"\\s*$`, 'm'),
  );
  assert.match(toml, /^compatibility_date\s*=\s*"\d{4}-\d{2}-\d{2}"\s*$/m);
});

test('SPA fallback relies on Pages defaults: no 404.html, no catch-all _redirects', () => {
  assert.ok(
    !existsSync(join(root, 'public', '404.html')),
    'public/404.html would turn off the Pages SPA fallback',
  );
  const redirects = join(root, 'public', '_redirects');
  if (existsSync(redirects)) {
    assert.doesNotMatch(
      readFileSync(redirects, 'utf8'),
      /^\s*\/\*\s+\/index(\.html)?\s+200\b/m,
      'a "/* /index.html 200" rule is ignored by Pages as an infinite loop; rely on the default SPA fallback',
    );
  }
});

test('.gitignore keeps build output, caches and secrets out of git', () => {
  mustExist('.gitignore');
  const lines = read('.gitignore')
    .split(/\r?\n/)
    .map((l) => l.trim());
  for (const entry of [
    '/node_modules',
    '/dist',
    '/.angular/cache',
    '.wrangler',
    '.env',
    '.dev.vars',
  ]) {
    const bare = entry.replace(/^\//, '');
    assert.ok(
      lines.some((l) => l === entry || l === bare || l === `${bare}/` || l === `/${bare}/`),
      `.gitignore must list ${entry}`,
    );
  }
});

test('index.html has the app title, lang and root element', () => {
  mustExist('src/index.html');
  const html = read('src/index.html');
  assert.match(html, /<html[^>]*\blang="en"/);
  assert.match(html, /<title>Kalimba song library<\/title>/);
  assert.match(html, /<app-root><\/app-root>/);
});

test('README documents commands, Pages settings and the manual live check', () => {
  mustExist('README.md');
  const md = read('README.md');
  for (const needle of [
    'npm ci',
    'npm run build',
    'npm run lint',
    'npm test',
    'npm run preview',
    'npm run test:scaffold',
    OUTPUT_DIR,
    '.nvmrc',
  ]) {
    assert.ok(md.includes(needle), `README must mention "${needle}"`);
  }
  assert.match(md, /Cloudflare Pages/);
  assert.match(md, /deep link/i);
});

test('nothing private: no env files or old-app content outside docs/', () => {
  const skip = new Set(['node_modules', 'dist', '.git', '.angular', '.wrangler', 'docs', 'tests']);
  const offenders = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue;
      const p = join(dir, name);
      const rel = relative(root, p);
      if (statSync(p).isDirectory()) {
        walk(p);
        continue;
      }
      if (/^\.env(\..*)?$/.test(name) && name !== '.env.example')
        offenders.push(`${rel} (env file)`);
      if (name === '.dev.vars') offenders.push(`${rel} (secrets file)`);
      if (/\.(ts|js|mjs|json|html|scss|css|md|toml)$/.test(name) && name !== 'package-lock.json') {
        const text = readFileSync(p, 'utf8');
        if (/beth'?s ?notes/i.test(text)) offenders.push(`${rel} (Beth's Notes)`);
        if (/supabase\.co|service_role|sb_secret_/i.test(text))
          offenders.push(`${rel} (Supabase credentials)`);
      }
    }
  };
  walk(root);
  assert.deepEqual(offenders, []);
});
