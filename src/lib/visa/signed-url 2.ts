import { createHmac, timingSafeEqual } from 'node:crypto';

/** Separate HMAC key so file tokens are not the AES key itself. */
export function fileSigningKey(master: Buffer): Buffer {
  return createHmac('sha256', master).update('takeotrip-visa-file-v1').digest();
}

export function signFileToken(path: string, expiresAt: number, key: Buffer): string {
  const body = Buffer.from(JSON.stringify({ path, exp: expiresAt })).toString('base64url');
  const sig = createHmac('sha256', key).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyFileToken(token: string, key: Buffer, now = Date.now()): string | null {
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac('sha256', key).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as { path?: string; exp?: number };
    if (!parsed.path || typeof parsed.exp !== 'number') return null;
    if (parsed.exp <= now) return null;
    return parsed.path;
  } catch {
    return null;
  }
}
