/**
 * Crop the downloaded royalty-free originals and write responsive AVIF, WebP, and JPG.
 * Originals stay in images/originals (not published). The site only serves public/images.
 */
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = path.join(root, 'public/images');
const originalDir = path.join(root, 'images/originals');

const jobs = [
  {
    name: 'hero',
    src: '/tmp/photos/hero.jpg',
    original: 'santorini-tania-mousinho.jpg',
    // Portrait frame: keep the blue domes and the sea in a 16:9 band.
    extract: { left: 0, top: 640, width: 1800, height: 1012 },
    widths: [768, 1280, 1920],
  },
  {
    name: 'dubai',
    src: '/tmp/photos/dubai.jpg',
    original: 'dubai-burj-khalifa.jpg',
    widths: [640, 960],
    ratio: [3, 2],
  },
  {
    name: 'london',
    src: '/tmp/photos/candidates/bigben.jpg',
    original: 'london-big-ben.jpg',
    widths: [640, 960],
    ratio: [3, 2],
  },
  {
    name: 'newyork',
    src: '/tmp/photos/candidates/liberty.jpg',
    original: 'new-york-statue-of-liberty.jpg',
    widths: [640, 960],
    ratio: [3, 2],
  },
  {
    name: 'singapore',
    src: '/tmp/photos/candidates/mbs.jpg',
    original: 'singapore-marina-bay-sands.jpg',
    widths: [640, 960],
    ratio: [3, 2],
  },
  {
    name: 'corporate',
    src: '/tmp/photos/candidates/window.jpg',
    original: 'corporate-airplane-window.jpg',
    extract: { left: 0, top: 280, width: 2000, height: 1500 },
    widths: [640, 1100],
  },
];

async function render(name, input, widths) {
  const meta = await sharp(input).metadata();
  const files = [];
  for (const width of widths) {
    const pipeline = sharp(input).resize({ width, withoutEnlargement: false });
    const avif = await pipeline.clone().avif({ quality: 42, effort: 5 }).toBuffer();
    const webp = await pipeline.clone().webp({ quality: 72, effort: 5 }).toBuffer();
    const jpg = await pipeline.clone().jpeg({ quality: 74, mozjpeg: true }).toBuffer();
    const base = path.join(outDir, `${name}-${width}`);
    await sharp(avif).toFile(`${base}.avif`);
    await sharp(webp).toFile(`${base}.webp`);
    await sharp(jpg).toFile(`${base}.jpg`);
    const sized = await sharp(jpg).metadata();
    files.push({
      width,
      height: sized.height,
      bytes: { avif: avif.length, webp: webp.length, jpg: jpg.length },
    });
  }
  return { intrinsic: { width: meta.width, height: meta.height }, files };
}

await mkdir(outDir, { recursive: true });
await mkdir(originalDir, { recursive: true });

const report = {};
for (const job of jobs) {
  await copyFile(job.src, path.join(originalDir, job.original));
  let input = sharp(job.src).rotate();
  if (job.extract) input = input.extract(job.extract);
  else if (job.ratio) {
    const meta = await sharp(job.src).metadata();
    const [rw, rh] = job.ratio;
    const target = rw / rh;
    const current = meta.width / meta.height;
    let width = meta.width;
    let height = meta.height;
    let left = 0;
    let top = 0;
    if (current > target) {
      width = Math.round(meta.height * target);
      left = Math.round((meta.width - width) / 2);
    } else if (current < target) {
      height = Math.round(meta.width / target);
      top = Math.round((meta.height - height) / 2);
    }
    input = input.extract({ left, top, width, height });
  }
  const buf = await input.png().toBuffer();
  report[job.name] = await render(job.name, buf, job.widths);
  console.log(job.name, JSON.stringify(report[job.name].files));
}
