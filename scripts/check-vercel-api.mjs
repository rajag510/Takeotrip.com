import * as esbuild from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile, cp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Vercel compiles api/index.ts and the TypeScript it imports, then Node ESM loads
 * those .js files. This recreates that layout in a temp directory with no .ts
 * files and imports it, so an extensionless specifier fails here.
 */

const root = process.cwd();
const roots = ['api', 'src/lib', 'src/data/visa', 'functions'];

async function walk(dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.name.endsWith('.ts')) out.push(full);
  }
  return out;
}

const entryPoints = (await Promise.all(roots.map((dir) => walk(path.join(root, dir))))).flat();
const out = await mkdtemp(path.join(tmpdir(), 'takeotrip-api-'));

try {
  await esbuild.build({
    absWorkingDir: root,
    entryPoints,
    outdir: out,
    outbase: root,
    bundle: false,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    logLevel: 'warning',
  });
  await esbuild.build({
    absWorkingDir: root,
    entryPoints: [path.join(root, 'functions/api/[[path]].ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    outfile: path.join(out, 'cloudflare-function.js'),
    logLevel: 'warning',
  });

  await mkdir(path.join(out, 'src/data/visa'), { recursive: true });
  await cp(path.join(root, 'src/data/visa/countries.json'), path.join(out, 'src/data/visa/countries.json'));
  await writeFile(path.join(out, 'package.json'), '{"type":"module"}\n');

  async function walkJs(dir, found = []) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walkJs(full, found);
      else if (entry.name.endsWith('.js')) found.push(full);
    }
    return found;
  }

  const jsFiles = await walkJs(out);
  const bad = [];
  for (const file of jsFiles) {
    if (file.endsWith('cloudflare-function.js')) continue;
    const source = await readFile(file, 'utf8');
    for (const match of source.matchAll(/\bfrom\s*['"](\.[^'"]+)['"]/g)) {
      const specifier = match[1];
      if (!specifier.endsWith('.js') && !specifier.endsWith('.json') && !specifier.endsWith('.mjs')) {
        bad.push(`${path.relative(out, file)} -> ${specifier}`);
      }
    }
  }
  if (bad.length) {
    console.error('Compiled API still has extensionless imports:\n' + bad.join('\n'));
    process.exit(1);
  }

  const visaJs = await readFile(path.join(out, 'src/lib/visa.js'), 'utf8');
  if (!visaJs.includes('countries.json') || !visaJs.includes('with')) {
    console.error('Compiled visa.js is missing the JSON import attribute.');
    process.exit(1);
  }
  const entryJs = await readFile(path.join(out, 'api/index.js'), 'utf8');
  if (!entryJs.includes('../src/lib/api.js')) {
    console.error('Compiled api/index.js does not import ../src/lib/api.js.');
    process.exit(1);
  }

  const probe = `
import { pathToFileURL } from 'node:url';
const mod = await import(pathToFileURL(${JSON.stringify(path.join(out, 'api/index.js'))}).href);
const names = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];
for (const name of names) {
  if (typeof mod[name] !== 'function') {
    console.error('api/index.js is missing export ' + name);
    process.exit(1);
  }
}
if (!mod.default || typeof mod.default.fetch !== 'function') {
  console.error('api/index.js is missing default.fetch');
  process.exit(1);
}
const calls = [
  ['hotels', 'https://www.takeotrip.com/api/hotels', new Set([400])],
  ['rates-invalid', 'https://www.takeotrip.com/api/rates?from=NO&to=USD', new Set([400])],
  ['rates-rewrite', 'https://www.takeotrip.com/api?__takeotrip_path=rates&from=INR&to=USD', new Set([200, 404, 502])],
  ['fx-rewrite', 'https://www.takeotrip.com/api?__takeotrip_path=fx', new Set([200, 502])],
  ['fx', 'https://www.takeotrip.com/api/fx', new Set([200, 502])],
  ['rates', 'https://www.takeotrip.com/api/rates?from=INR&to=USD', new Set([200, 404, 502])],
];
const report = {};
for (const [label, url, allowed] of calls) {
  const response = await mod.GET(new Request(url));
  if (!(response instanceof Response) || !allowed.has(response.status)) {
    console.error(label + ' returned ' + (response && response.status));
    process.exit(1);
  }
  report[label] = response.status;
}
const viaDefault = await mod.default.fetch(new Request('https://www.takeotrip.com/api/hotels'));
if (viaDefault.status !== 400) {
  console.error('default.fetch /api/hotels returned ' + viaDefault.status);
  process.exit(1);
}
const pages = await import(pathToFileURL(${JSON.stringify(path.join(out, 'functions/api/[[path]].js'))}).href);
const pagesResponse = await pages.onRequest({ request: new Request('https://www.takeotrip.com/api/hotels') });
if (pagesResponse.status !== 400) {
  console.error('Cloudflare onRequest /api/hotels returned ' + pagesResponse.status);
  process.exit(1);
}
const bundled = await import(pathToFileURL(${JSON.stringify(path.join(out, 'cloudflare-function.js'))}).href);
const bundledResponse = await bundled.onRequest({ request: new Request('https://www.takeotrip.com/api/fx') });
if (bundledResponse.status !== 200 && bundledResponse.status !== 502) {
  console.error('Bundled Cloudflare function /api/fx returned ' + bundledResponse.status);
  process.exit(1);
}
report.pages = pagesResponse.status;
report.bundledFx = bundledResponse.status;
console.log(JSON.stringify(report));
`;

  const probeEnv = { ...process.env };
  delete probeEnv.VERCEL;
  delete probeEnv.VERCEL_ENV;
  delete probeEnv.CF_PAGES;
  const child = spawnSync(process.execPath, ['--input-type=module'], {
    input: probe,
    stdio: ['pipe', 'inherit', 'inherit'],
    env: probeEnv,
  });
  if (child.status !== 0) {
    console.error('Node could not load the compiled Vercel API.');
    process.exit(child.status || 1);
  }
  console.log(`Node loaded compiled api/index.js (${jsFiles.length} files, no extensionless imports).`);
} finally {
  await rm(out, { recursive: true, force: true });
}
