import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 159;
const errors = [];

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(full));
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

function pagePath(file) {
  const rel = path.relative(root, file).replaceAll(path.sep, '/');
  if (rel === 'index.html') return '/';
  return `/${rel.replace(/\/index\.html$/, '').replace(/\.html$/, '')}`;
}

const titles = new Map();
const descriptions = new Map();
const questions = new Map();

for (const file of await htmlFiles(root)) {
  const html = await readFile(file, 'utf8');
  const url = pagePath(file);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() || '';
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim() || '';
  const h1 = html.match(/<h1\b/g)?.length || 0;
  if (!title) errors.push(`${url}: missing title`);
  else if (title.length > TITLE_LIMIT) errors.push(`${url}: title is ${title.length} characters: ${title}`);
  if (!description) errors.push(`${url}: missing meta description`);
  else if (description.length > DESCRIPTION_LIMIT) errors.push(`${url}: description is ${description.length} characters`);
  if (h1 !== 1) errors.push(`${url}: expected 1 h1, found ${h1}`);
  if (title) {
    const previous = titles.get(title);
    if (previous) errors.push(`duplicate title on ${url} and ${previous}: ${title}`);
    else titles.set(title, url);
  }
  if (description) {
    const previous = descriptions.get(description);
    if (previous) errors.push(`duplicate description on ${url} and ${previous}`);
    else descriptions.set(description, url);
  }
  for (const tag of html.match(/<img\b[^>]*>/g) || []) {
    const alt = tag.match(/\salt="([^"]*)"/);
    if (!alt || !alt[1].trim()) errors.push(`${url}: image missing alt text (${tag.slice(0, 80)})`);
  }
  const faqRequired = new Set([
    '/',
    '/flights',
    '/hotels',
    '/holidays',
    '/visa',
    '/visa/thailand',
    '/visa/united-arab-emirates',
    '/visa/cambodia',
    '/visa/vietnam',
    '/visa/indonesia',
    '/visa/malaysia',
    '/visa/philippines',
    '/blog',
    '/flight-status',
    '/currency-converter',
    '/visa-map',
    '/trip-budget-calculator',
    '/deals',
  ]);
  const schemas = [];
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      errors.push(`${url}: JSON-LD is not valid JSON`);
      continue;
    }
    const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
    for (const node of nodes) if (node && node['@type'] === 'FAQPage') schemas.push(node);
  }
  const visible = [];
  for (const block of html.matchAll(/<details class="faq-item">([\s\S]*?)<\/details>/g)) {
    const question = block[1].match(/<h3>([\s\S]*?)<\/h3>/);
    const answer = block[1].match(/<p>([\s\S]*?)<\/p>/);
    if (!question || !answer) {
      errors.push(`${url}: FAQ item is missing an h3 question or answer`);
      continue;
    }
    visible.push({ q: decodeHtml(question[1]), a: decodeHtml(answer[1]) });
  }
  if (faqRequired.has(url)) {
    if (schemas.length !== 1) errors.push(`${url}: expected 1 FAQPage, found ${schemas.length}`);
    else checkFaq(url, schemas[0], visible, errors, questions);
  } else if (schemas.length || visible.length) {
    errors.push(`${url}: FAQ is not allowed on this page`);
  }
}

function decodeHtml(value) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkFaq(url, schema, visible, errors, questions) {
  const entities = Array.isArray(schema.mainEntity) ? schema.mainEntity : [];
  if (entities.length < 4 || entities.length > 6) errors.push(`${url}: FAQ has ${entities.length} questions, expected 4 to 6`);
  if (entities.length !== visible.length) errors.push(`${url}: FAQPage has ${entities.length} questions and the page shows ${visible.length}`);
  entities.forEach((entity, index) => {
    const q = String(entity.name || '').replace(/\s+/g, ' ').trim();
    const a = String(entity.acceptedAnswer?.text || '').replace(/\s+/g, ' ').trim();
    const words = a.split(/\s+/).filter(Boolean).length;
    if (words < 40 || words > 80) errors.push(`${url}: answer ${index + 1} is ${words} words`);
    const shown = visible[index];
    if (shown && (shown.q !== q || shown.a !== a)) errors.push(`${url}: FAQPage text does not match the visible FAQ at question ${index + 1}`);
    if (!q || !a) errors.push(`${url}: FAQPage question ${index + 1} is incomplete`);
    const previous = questions.get(q);
    if (previous) errors.push(`duplicate FAQ question on ${url} and ${previous}: ${q}`);
    else questions.set(q, url);
  });
}

const htmlByPath = new Map();
for (const file of await htmlFiles(root)) htmlByPath.set(pagePath(file), await readFile(file, 'utf8'));
const indexable = [];
const excluded = [];
for (const [url, html] of htmlByPath) {
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) excluded.push(url);
  else indexable.push(url);
}
const sitemapRaw = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
const sitemapUrls = [...sitemapRaw.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname.replace(/\/$/, '') || '/');
if (!/Sitemap:\s+\S+\/sitemap\.xml/.test(robots)) errors.push('robots.txt does not reference /sitemap.xml');
const sitemapSet = new Set(sitemapUrls);
if (sitemapSet.size !== sitemapUrls.length) errors.push('sitemap has duplicate URLs');
for (const url of indexable) if (!sitemapSet.has(url)) errors.push(`indexable page missing from sitemap: ${url}`);
for (const url of sitemapUrls) {
  if (!htmlByPath.has(url)) errors.push(`sitemap URL has no HTML page: ${url}`);
  else if (excluded.includes(url)) errors.push(`sitemap includes a noindex page: ${url}`);
}
const driveBody = `(function () {
      var script = document.createElement("script");
      script.async = 1;
      script.setAttribute("data-cmp-ab","2");
      script.src = 'https://tpembars.com/Mzc3NjYy.js?t=377662';
      document.head.appendChild(script);
  })();`;
const driveOpen = '<script nowprocket data-noptimize="1" data-cfasync="false" data-wpfc-render="false" seraph-accel-crit="1" data-no-defer="1" data-cmp-ab="2">';
for (const [url, html] of htmlByPath) {
  const sensitive = url === '/admin' || url.startsWith('/admin/') || url === '/visa/track' || url.startsWith('/visa/track/') || /^\/visa\/[^/]+\/apply$/.test(url);
  const copies = html.split(driveBody).length - 1;
  const head = html.slice(0, html.search(/<\/head>/i));
  if (sensitive) {
    if (html.includes('tpembars.com') || copies !== 0) errors.push(`${url}: Drive script must be absent`);
    continue;
  }
  if (copies !== 1) errors.push(`${url}: expected the Drive snippet once, found ${copies}`);
  const at = html.indexOf(driveBody);
  const foot = html.lastIndexOf('</footer>');
  const bodyEnd = html.search(/<\/body>/i);
  if (head.includes('tpembars.com')) errors.push(`${url}: Drive snippet must not be in head`);
  if (!html.includes(driveOpen) || at < 0 || foot < 0 || at < foot || bodyEnd < 0 || at > bodyEnd) {
    errors.push(`${url}: Drive snippet must be the unchanged block at the end of body`);
  }
}
const crumbExempt = new Set(['/']);
for (const [url, html] of htmlByPath) {
  if (crumbExempt.has(url)) {
    if (html.includes('BreadcrumbList')) errors.push(`${url}: homepage must not include BreadcrumbList`);
    continue;
  }
  const count = html.split('BreadcrumbList').length - 1;
  if (count !== 1) errors.push(`${url}: expected 1 BreadcrumbList, found ${count}`);
}
console.log(`HTML pages: ${htmlByPath.size}. Indexable: ${indexable.length}. Sitemap: ${sitemapUrls.length}. Excluded noindex: ${excluded.sort().join(', ') || 'none'}.`);

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} SEO check(s) failed.`);
  process.exit(1);
}
console.log(`SEO check passed for ${titles.size} pages.`);
