import { randomBytes, scryptSync } from 'node:crypto';

const password = process.env.ADMIN_PASSWORD || '';
if (password.length < 12) {
  console.error('Set ADMIN_PASSWORD to at least 12 characters. It is not printed.');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const raw = randomBytes(20);
let bits = '';
for (const byte of raw) bits += byte.toString(2).padStart(8, '0');
let secret = '';
for (let i = 0; i + 5 <= bits.length; i += 5) secret += alphabet[Number.parseInt(bits.slice(i, i + 5), 2)];
console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`);
console.log(`ADMIN_TOTP_SECRET=${secret}`);
console.log('Add the TOTP secret to an authenticator app. Do not commit either value.');
