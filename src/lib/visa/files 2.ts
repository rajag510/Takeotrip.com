const MAX_BYTES = 5 * 1024 * 1024;

export type CheckedFile = { data: Buffer; mime: 'image/jpeg' | 'image/png' | 'application/pdf'; width?: number; height?: number };

export function inspectUpload(data: Buffer, mimeHint: string, kind: 'passport' | 'photo'): CheckedFile {
  if (data.length === 0 || data.length > MAX_BYTES) throw new Error('file must be between 1 byte and 5MB');
  const mime = sniff(data);
  if (kind === 'photo' && mime === 'application/pdf') throw new Error('photo must be JPG or PNG');
  if (kind === 'passport' && !mime) throw new Error('passport scan must be PDF, JPG, or PNG');
  if (!mime) throw new Error('unrecognised file type');
  if (mimeHint && mimeHint !== 'application/octet-stream' && mimeHint !== mime) {
    throw new Error('file contents do not match the declared type');
  }
  if (mime === 'application/pdf') {
    if (hasActivePdf(data)) throw new Error('passport scan must be PDF, JPG, or PNG');
    return { data, mime };
  }
  if (looksPolyglot(data)) throw new Error('unrecognised file type');
  const stripped = mime === 'image/jpeg' ? stripJpeg(data) : stripPng(data);
  const size = mime === 'image/jpeg' ? jpegSize(stripped) : pngSize(stripped);
  if (!size || size.width < 100 || size.height < 100 || size.width > 10000 || size.height > 10000) {
    throw new Error('image dimensions must be between 100 and 10000 pixels');
  }
  return { data: stripped, mime, ...size };
}

function hasActivePdf(data: Buffer): boolean {
  const head = data.subarray(0, Math.min(data.length, 8192)).toString('latin1');
  return /\/JavaScript|\/JS\b|\/Launch|\/EmbeddedFile|\/OpenAction/.test(head);
}

function looksPolyglot(data: Buffer): boolean {
  const head = data.subarray(0, Math.min(data.length, 512)).toString('latin1').toLowerCase();
  return head.includes('<script') || head.includes('<?php') || head.includes('<html');
}

function sniff(data: Buffer): CheckedFile['mime'] | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (data.subarray(0, 5).toString('utf8') === '%PDF-') return 'application/pdf';
  return null;
}

/** Drop APP1 (EXIF) and APP2 (common XMP/ICC extras that can carry metadata). */
export function stripJpeg(data: Buffer): Buffer {
  if (data[0] !== 0xff || data[1] !== 0xd8) throw new Error('not a jpeg');
  const parts: Buffer[] = [data.subarray(0, 2)];
  let offset = 2;
  while (offset + 4 < data.length) {
    if (data[offset] !== 0xff) break;
    const marker = data[offset + 1];
    if (marker === 0xda) {
      parts.push(data.subarray(offset));
      return Buffer.concat(parts);
    }
    const length = data.readUInt16BE(offset + 2);
    const drop = marker === 0xe1 || marker === 0xe2;
    if (!drop) parts.push(data.subarray(offset, offset + 2 + length));
    offset += 2 + length;
  }
  return Buffer.concat(parts);
}

export function stripPng(data: Buffer): Buffer {
  const signature = data.subarray(0, 8);
  const keep: Buffer[] = [signature];
  let offset = 8;
  const drop = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME']);
  while (offset + 12 <= data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.subarray(offset + 4, offset + 8).toString('ascii');
    const chunkEnd = offset + 12 + length;
    if (chunkEnd > data.length) break;
    if (!drop.has(type)) keep.push(data.subarray(offset, chunkEnd));
    offset = chunkEnd;
    if (type === 'IEND') break;
  }
  return Buffer.concat(keep);
}

function jpegSize(data: Buffer): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) return null;
    const marker = data[offset + 1];
    if (marker === 0xda) return null;
    const length = data.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: data.readUInt16BE(offset + 5), width: data.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  return null;
}

function pngSize(data: Buffer): { width: number; height: number } | null {
  if (data.length < 24) return null;
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}
