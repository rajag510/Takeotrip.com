import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/** 32-byte key from base64 VISA_ENCRYPTION_KEY. */
export function parseEncryptionKey(value: string): Buffer {
  const key = Buffer.from(value.trim(), 'base64');
  if (key.length !== 32) throw new Error('VISA_ENCRYPTION_KEY must decode to 32 bytes');
  return key;
}

/** AES-256-GCM. Output is base64url(iv | tag | ciphertext). */
export function encryptString(plaintext: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString('base64url');
}

export function decryptString(payload: string, key: Buffer): string {
  const raw = Buffer.from(payload, 'base64url');
  if (raw.length < 12 + 16 + 1) throw new Error('ciphertext too short');
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const ciphertext = raw.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

export function hashSecret(secret: string): string {
  return createHmac('sha256', 'takeotrip-visa-secret').update(secret).digest('base64url');
}

export function secretsMatch(secret: string, hash: string): boolean {
  const got = Buffer.from(hashSecret(secret));
  const expected = Buffer.from(hash);
  if (got.length !== expected.length) return false;
  return timingSafeEqual(got, expected);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [kind, salt, hash] = stored.split('$');
  if (kind !== 'scrypt' || !salt || !hash) return false;
  const saltBuf = Buffer.from(salt, 'base64url');
  const expected = Buffer.from(hash, 'base64url');
  const got = scryptSync(password, saltBuf, expected.length, { N: 16384, r: 8, p: 1 });
  if (got.length !== expected.length) return false;
  return timingSafeEqual(got, expected);
}

export function randomToken(bytes = 24): string {
  return randomBytes(bytes).toString('base64url');
}
