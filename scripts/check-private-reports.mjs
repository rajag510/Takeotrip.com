import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const forbidden = /security-report|security report/i;
const allowedRoot = path.resolve(root, 'artifacts');
const errors = [];

async function walk(dir, visit) {
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, visit);
    else await visit(full);
  }
}

function isAllowed(file) {
  const resolved = path.resolve(file);
  return resolved === allowedRoot || resolved.startsWith(allowedRoot + path.sep);
}

async function scanTree(label, dir) {
  await walk(dir, async (file) => {
    const rel = path.relative(root, file);
    if (forbidden.test(rel) || forbidden.test(path.basename(file))) {
      errors.push(`${label} contains a private report file: ${rel}`);
      return;
    }
    if (!/\.(html|xml|txt|md|json|mjs|js|css)$/i.test(file)) return;
    const text = await readFile(file, 'utf8').catch(() => '');
    if (forbidden.test(text)) errors.push(`${label} references the private security report: ${rel}`);
  });
}

const wrangler = await readFile(path.join(root, 'wrangler.toml'), 'utf8');
const pagesOut = wrangler.match(/pages_build_output_dir\s*=\s*"([^"]+)"/);
if (!pagesOut || pagesOut[1] !== 'dist') {
  errors.push('Cloudflare pages_build_output_dir must stay "dist" so artifacts/ is not deployed');
}
if (pagesOut && (pagesOut[1] === 'artifacts' || pagesOut[1].startsWith('artifacts/'))) {
  errors.push('Cloudflare publish directory points at the private report folder');
}
const vercel = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
if (vercel.outputDirectory && vercel.outputDirectory !== 'dist') {
  errors.push('Vercel outputDirectory must stay "dist" so artifacts/ is not deployed');
}
const vercelText = JSON.stringify(vercel);
if (vercelText.includes('artifacts/') || vercelText.includes('"artifacts"')) {
  errors.push('vercel.json points at the private report folder');
}
try {
  await stat(path.join(root, 'dist', 'artifacts'));
  errors.push('dist/artifacts exists. The private report folder must not be published');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await scanTree('public', path.join(root, 'public'));
await scanTree('dist', path.join(root, 'dist'));
await scanTree('src', path.join(root, 'src'));

const sitemap = path.join(root, 'dist', 'sitemap.xml');
try {
  const body = await readFile(sitemap, 'utf8');
  if (forbidden.test(body)) errors.push('sitemap.xml references the private security report');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

await walk(allowedRoot, async (file) => {
  if (!isAllowed(file)) errors.push(`private report escaped artifacts/: ${file}`);
});

const marker = path.join(allowedRoot, '.private');
try {
  await stat(marker);
} catch {
  errors.push('artifacts/.private marker is missing');
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} private-report check(s) failed.`);
  process.exit(1);
}
console.log('Private security report stays under artifacts/ only. public/, src/, and dist/ do not contain it.');
