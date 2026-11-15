/**
 * Rebuild Takeotrip.com brand assets from the two source wordmarks.
 *
 * Swap point:
 *   public/brand/source/logo-color.png  — navy #1A1F71 on transparent (light UI, light OG)
 *   public/brand/source/logo-white.png  — white on transparent (dark UI)
 *
 * Run `npm run brand` after replacing either file. Components only read
 * paths from src/data/brand.ts, which points at the files this script writes.
 */
import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const brandDir = path.join(root, 'public/brand');
const sourceDir = path.join(brandDir, 'source');
const uploads = path.join(root, 'uploads');

const NAVY = '#1A1F71';
const INK = { r: 26, g: 31, b: 113, alpha: 1 };

async function ensureSources() {
  await mkdir(sourceDir, { recursive: true });
  const colorDest = path.join(sourceDir, 'logo-color.png');
  const whiteDest = path.join(sourceDir, 'logo-white.png');
  if (!existsSync(colorDest)) {
    const from = path.join(uploads, 'noBgColor_51f2.png');
    if (!existsSync(from)) throw new Error('Missing navy wordmark. Place it at public/brand/source/logo-color.png');
    await copyFile(from, colorDest);
  }
  if (!existsSync(whiteDest)) {
    const from = path.join(uploads, 'noBgWhite_9acb.png');
    if (!existsSync(from)) throw new Error('Missing white wordmark. Place it at public/brand/source/logo-white.png');
    await copyFile(from, whiteDest);
  }
  return { colorDest, whiteDest };
}

async function alphaMask(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const cols = new Uint32Array(w);
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 16) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        cols[x] += 1;
      }
    }
  }
  return { cols, minX, minY, maxX, maxY, width: w, height: h };
}

/** Leftmost ink run is the T. Stop at the first real gap before the next letter. */
function glyphBox(mask) {
  let x = mask.minX;
  while (x <= mask.maxX && mask.cols[x] < 3) x += 1;
  const start = x;
  while (x <= mask.maxX && mask.cols[x] >= 3) x += 1;
  const pad = 6;
  const left = Math.max(0, start - pad);
  const right = Math.min(mask.width - 1, x - 1 + pad);
  const top = Math.max(0, mask.minY - pad);
  const bottom = Math.min(mask.height - 1, mask.maxY + pad);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function exportWordmark(file, name, box) {
  const trimmed = sharp(file).extract({
    left: box.minX,
    top: box.minY,
    width: box.maxX - box.minX + 1,
    height: box.maxY - box.minY + 1,
  });
  const width = 840;
  const pipeline = trimmed.clone().resize({ width, withoutEnlargement: false });
  const png = await pipeline.clone().png({ compressionLevel: 9, palette: true, quality: 92 }).toBuffer();
  const webp = await pipeline.clone().webp({ quality: 68, effort: 6, alphaQuality: 100 }).toBuffer();
  const avif = await pipeline.clone().avif({ quality: 36, effort: 7 }).toBuffer();
  await writeFile(path.join(brandDir, `${name}.png`), png);
  await writeFile(path.join(brandDir, `${name}.webp`), webp);
  await writeFile(path.join(brandDir, `${name}.avif`), avif);
  const meta = await sharp(png).metadata();
  return { png, webp, avif, width: meta.width, height: meta.height, bytes: { png: png.length, webp: webp.length, avif: avif.length } };
}

function ico(images) {
  const count = images.length;
  const headerLen = 6 + count * 16;
  let offset = headerLen;
  const entries = [];
  for (const image of images) {
    const entry = Buffer.alloc(16);
    const dim = image.size >= 256 ? 0 : image.size;
    entry.writeUInt8(dim, 0);
    entry.writeUInt8(dim, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += image.png.length;
  }
  const dir = Buffer.alloc(6);
  dir.writeUInt16LE(0, 0);
  dir.writeUInt16LE(1, 2);
  dir.writeUInt16LE(count, 4);
  return Buffer.concat([dir, ...entries, ...images.map((image) => image.png)]);
}

async function iconPng({ size, background, glyph, radius, padding }) {
  const inner = Math.round(size * (1 - padding * 2));
  const glyphBuf = await sharp(glyph).resize({ height: inner, fit: 'inside' }).png().toBuffer();
  const gMeta = await sharp(glyphBuf).metadata();
  const left = Math.round((size - gMeta.width) / 2);
  const top = Math.round((size - gMeta.height) / 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" rx="${radius}" fill="${background}"/>
  </svg>`;
  return sharp(Buffer.from(svg))
    .composite([{ input: glyphBuf, left, top }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  await mkdir(brandDir, { recursive: true });
  await mkdir(path.join(root, 'src/data'), { recursive: true });
  const { colorDest, whiteDest } = await ensureSources();
  const colorMask = await alphaMask(colorDest);
  const whiteMask = await alphaMask(whiteDest);
  const colorBox = {
    minX: colorMask.minX,
    minY: colorMask.minY,
    maxX: colorMask.maxX,
    maxY: colorMask.maxY,
  };
  const whiteBox = {
    minX: whiteMask.minX,
    minY: whiteMask.minY,
    maxX: whiteMask.maxX,
    maxY: whiteMask.maxY,
  };

  const color = await exportWordmark(colorDest, 'logo-color', colorBox);
  const white = await exportWordmark(whiteDest, 'logo-white', whiteBox);

  const tBox = glyphBox(colorMask);
  const tWhiteBox = glyphBox(whiteMask);
  const tNavy = await sharp(colorDest).extract(tBox).png().toBuffer();
  const tWhite = await sharp(whiteDest).extract(tWhiteBox).png().toBuffer();
  await writeFile(path.join(brandDir, 'mark-t.png'), tNavy);

  const icons = [
    ['favicon-16.png', await iconPng({ size: 16, background: '#ffffff', glyph: tNavy, radius: 3, padding: 0.18 })],
    ['favicon-32.png', await iconPng({ size: 32, background: '#ffffff', glyph: tNavy, radius: 7, padding: 0.18 })],
    ['apple-touch-icon.png', await iconPng({ size: 180, background: '#ffffff', glyph: tNavy, radius: 0, padding: 0.22 })],
    ['icon-192.png', await iconPng({ size: 192, background: '#ffffff', glyph: tNavy, radius: 42, padding: 0.2 })],
    ['icon-512.png', await iconPng({ size: 512, background: '#ffffff', glyph: tNavy, radius: 112, padding: 0.2 })],
    ['maskable-512.png', await iconPng({ size: 512, background: NAVY, glyph: tWhite, radius: 0, padding: 0.32 })],
  ];
  for (const [name, buf] of icons) await writeFile(path.join(brandDir, name), buf);

  const icoBuf = ico([
    { size: 16, png: icons[0][1] },
    { size: 32, png: icons[1][1] },
  ]);
  await writeFile(path.join(brandDir, 'favicon.ico'), icoBuf);
  await writeFile(path.join(root, 'public/favicon.ico'), icoBuf);

  const logoW = 820;
  const logoPng = await sharp(color.png).resize({ width: logoW }).png().toBuffer();
  const logoMeta = await sharp(logoPng).metadata();
  const ogW = 1200;
  const ogH = 630;
  const logoLeft = Math.round((ogW - logoMeta.width) / 2);
  const logoTop = 210;
  const ogSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${ogW}" height="${ogH}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6f7fb"/>
      <stop offset="1" stop-color="#e4e7f4"/>
    </linearGradient>
  </defs>
  <rect width="${ogW}" height="${ogH}" fill="url(#sky)"/>
  <rect width="${ogW}" height="10" fill="${NAVY}"/>
  <text x="80" y="150" fill="${NAVY}" font-family="DejaVu Sans, sans-serif" font-size="22" letter-spacing="5">FLIGHT SEARCH FOR INDIA</text>
  <text x="80" y="520" fill="#3c4278" font-family="DejaVu Sans, sans-serif" font-size="30">Cached fares in rupees. Book on Aviasales.</text>
  <text x="80" y="568" fill="#1A1F71" font-family="DejaVu Sans, sans-serif" font-size="22">Takeotrip.com</text>
</svg>`;
  const og = await sharp(Buffer.from(ogSvg))
    .composite([{ input: logoPng, left: logoLeft, top: logoTop }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(path.join(root, 'public/og.png'), og);
  await writeFile(path.join(root, 'public/og.webp'), await sharp(og).webp({ quality: 82 }).toBuffer());

  const ratio = color.width / color.height;
  const metrics = {
    color: NAVY,
    ratio: Number(ratio.toFixed(5)),
    colorLogo: {
      avif: '/brand/logo-color.avif',
      webp: '/brand/logo-color.webp',
      png: '/brand/logo-color.png',
      width: color.width,
      height: color.height,
    },
    whiteLogo: {
      avif: '/brand/logo-white.avif',
      webp: '/brand/logo-white.webp',
      png: '/brand/logo-white.png',
      width: white.width,
      height: white.height,
    },
    mark: {
      ico: '/favicon.ico',
      svgNote: 'Raster monogram cropped from the wordmark T',
      png16: '/brand/favicon-16.png',
      png32: '/brand/favicon-32.png',
      apple: '/brand/apple-touch-icon.png',
      icon192: '/brand/icon-192.png',
      icon512: '/brand/icon-512.png',
      maskable: '/brand/maskable-512.png',
    },
    og: '/og.png',
    bytes: { color: color.bytes, white: white.bytes, og: og.length, ico: icoBuf.length },
    ink: INK,
  };
  await writeFile(path.join(root, 'src/data/brand.metrics.json'), JSON.stringify(metrics, null, 2));
  console.log(JSON.stringify({ ratio: metrics.ratio, bytes: metrics.bytes, tBox, color: { w: color.width, h: color.height } }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
