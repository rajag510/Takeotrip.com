import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import { decryptString, encryptString, hashPassword, parseEncryptionKey } from '../src/lib/visa/crypto';
import { handleVisa, setVisaRepository } from '../src/lib/visa/http';
import { MemoryRepository, type VisaRecord } from '../src/lib/visa/repository';
import { retainApplications } from '../src/lib/visa/retain';
import { listAsAdmin, viewAsApplicant } from '../src/lib/visa/access';
import { fileSigningKey, signFileToken, verifyFileToken } from '../src/lib/visa/signed-url';
import { totp } from '../src/lib/visa/totp';

const KEY = Buffer.alloc(32, 9).toString('base64');
process.env.VISA_ENCRYPTION_KEY = KEY;
process.env.ADMIN_EMAIL = 'owner@example.com';
process.env.ADMIN_PASSWORD_HASH = hashPassword('correct horse battery');
process.env.ADMIN_TOTP_SECRET = 'JBSWY3DPEHPK3PXP';
process.env.SITE_URL = 'http://127.0.0.1:4177';
delete process.env.RESEND_API_KEY;
delete process.env.WHATSAPP_TOKEN;
delete process.env.TURNSTILE_SECRET_KEY;

function png(width: number, height: number) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, sum]);
  };
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function call(repo: MemoryRepository, method: string, path: string, body: Buffer | object = Buffer.alloc(0), headers: Record<string, string> = {}, now = Date.parse('2026-11-06T12:00:00Z')) {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
  return handleVisa({
    method,
    url: `http://127.0.0.1:4177${path}`,
    headers: {
      origin: 'http://127.0.0.1:4177',
      host: '127.0.0.1:4177',
      'x-takeotrip-request': 'visa',
      ...headers,
    },
    body: payload,
    ip: '203.0.113.10',
  }, repo, now);
}

test('passport number encrypts and decrypts', () => {
  const key = parseEncryptionKey(KEY);
  const enc = encryptString('TEST1234', key);
  assert.notEqual(enc, 'TEST1234');
  assert.equal(decryptString(enc, key), 'TEST1234');
  assert.throws(() => decryptString(enc, Buffer.alloc(32, 3)));
});

test('signed file links expire', () => {
  const signing = fileSigningKey(parseEncryptionKey(KEY));
  const token = signFileToken('app/passport', 1_000, signing);
  assert.equal(verifyFileToken(token, signing, 999), 'app/passport');
  assert.equal(verifyFileToken(token, signing, 1_000), null);
  assert.equal(verifyFileToken(`${token}x`, signing, 999), null);
});

test('retention deletes documents and personal fields after the window', async () => {
  const repo = new MemoryRepository();
  const old = '2026-01-01T00:00:00.000Z';
  const record: VisaRecord = {
    id: 'id1', ref: 'VT-OLD', secretHash: 'x', countrySlug: 'thailand', countryName: 'Thailand',
    status: 'rejected', createdAt: old, updatedAt: old, closedAt: old, purgedAt: null,
    fullName: 'Asha Rao', email: 'asha@example.com', whatsapp: '919800000000', nationality: 'Indian',
    passportExpiry: '2030-01-01', passportNumberEnc: 'cipher', purpose: 'tourist', visaOption: '', depart: '2026-02-01', ret: '',
    files: [{ id: 'f', kind: 'passport', path: 'id1/passport', mime: 'image/png', bytes: 3, name: 'passport' }],
    notes: [{ id: 'n', at: old, body: 'secret note', visibility: 'internal' }], messages: [], history: [],
  };
  await repo.insert(record);
  await repo.putBytes('id1/passport', Buffer.from('png'), 'image/png');
  const recent: VisaRecord = { ...record, id: 'id2', ref: 'VT-NEW', closedAt: '2026-11-05T00:00:00.000Z', files: [] };
  await repo.insert(recent);
  const purged = await retainApplications(repo, 30, Date.parse('2026-11-06T12:00:00Z'));
  assert.deepEqual(purged, ['VT-OLD']);
  const kept = await repo.byRef('VT-OLD');
  assert.equal(kept?.fullName, '');
  assert.equal(kept?.email, '');
  assert.equal(kept?.passportNumberEnc, '');
  assert.equal(kept?.files.length, 0);
  assert.equal(kept?.status, 'rejected');
  assert.equal(await repo.getBytes('id1/passport'), null);
  assert.equal((await repo.byRef('VT-NEW'))?.fullName, 'Asha Rao');
});

test('a visitor cannot list, open, or download applications', async () => {
  const repo = new MemoryRepository();
  setVisaRepository(repo);
  await assert.rejects(() => listAsAdmin(repo, null));
  const denied = await call(repo, 'GET', '/api/visa/admin/applications');
  assert.equal(denied.status, 401);
  const closed = await call(repo, 'POST', '/api/visa/apply', {
    countrySlug: 'japan', visaOption: 'Tourist visa (TR), single entry', fullName: 'Asha Rao', nationality: 'Indian',
    passportNumber: 'TEST1234', passportExpiry: '2030-01-01', depart: '2026-12-01', purpose: 'tourist',
    email: 'asha@example.com', consent: true,
  });
  assert.equal(closed.status, 400);
  const exempt = await call(repo, 'POST', '/api/visa/apply', {
    countrySlug: 'thailand', visaOption: '30-day tourism visa exemption', fullName: 'Asha Rao', nationality: 'Indian',
    passportNumber: 'TEST1234', passportExpiry: '2030-01-01', depart: '2026-12-01', purpose: 'tourist',
    email: 'asha@example.com', consent: true,
  });
  assert.equal(exempt.status, 400);

  const created = await call(repo, 'POST', '/api/visa/apply', {
    countrySlug: 'thailand', visaOption: 'Tourist visa (TR), single entry', fullName: 'Asha Rao', nationality: 'Indian', passportNumber: 'TEST1234',
    passportExpiry: '2030-01-01', depart: '2026-12-01', purpose: 'tourist', email: 'asha@example.com', consent: true,
  });
  assert.equal(created.status, 200);
  const { ref, secret } = created.body as { ref: string; secret: string };
  const photo = png(120, 120);
  for (const kind of ['passport', 'photo'] as const) {
    const uploaded = await call(repo, 'POST', '/api/visa/upload', photo, {
      'x-visa-ref': ref, 'x-visa-secret': secret, 'x-visa-kind': kind, 'x-visa-mime': 'image/png', 'content-type': 'image/png',
    });
    assert.equal(uploaded.status, 200, JSON.stringify(uploaded.body));
  }
  const submitted = await call(repo, 'POST', '/api/visa/submit', { ref, secret, consent: true });
  assert.equal(submitted.status, 200);

  const stranger = await call(repo, 'GET', `/api/visa/track?ref=${ref}&k=wrong-secret`);
  assert.equal(stranger.status, 404);
  const ownerView = await viewAsApplicant(repo, ref, secret);
  assert.ok(ownerView);
  assert.equal('passportNumber' in ownerView, false);
  assert.equal(JSON.stringify(ownerView).includes('TEST1234'), false);
  assert.equal(ownerView.files.some((file) => 'path' in file), false);

  const now = Date.parse('2026-11-06T12:00:00Z');
  const code = totp(process.env.ADMIN_TOTP_SECRET || '', now);
  const login = await call(repo, 'POST', '/api/visa/admin/login', {
    email: 'owner@example.com', password: 'correct horse battery', totp: code,
  });
  assert.equal(login.status, 200, JSON.stringify(login.body));
  const cookie = login.cookies?.[0]?.split(';')[0] || '';
  const list = await call(repo, 'GET', '/api/visa/admin/applications', Buffer.alloc(0), { cookie });
  assert.equal(list.status, 200);
  const rows = (list.body as { applications: { ref: string }[] }).applications;
  assert.equal(rows.some((row) => row.ref === ref), true);
  assert.equal(JSON.stringify(rows).includes('TEST1234'), false);

  const detail = await call(repo, 'GET', `/api/visa/admin/applications/${ref}`, Buffer.alloc(0), { cookie });
  assert.equal((detail.body as { application: { passportNumber: string } }).application.passportNumber, 'TEST1234');
  const fileUrl = (detail.body as { application: { files: { url: string }[] } }).application.files[0].url;
  const token = new URL(fileUrl, 'http://127.0.0.1').searchParams.get('token') || '';
  const open = await call(repo, 'GET', `/api/visa/admin/file?token=${encodeURIComponent(token)}`, Buffer.alloc(0), { cookie });
  assert.equal(open.status, 200);
  assert.equal(open.raw?.subarray(0, 4).equals(Buffer.from([137, 80, 78, 71])), true);
  const exp = JSON.parse(Buffer.from(token.split('.')[0], 'base64url').toString('utf8')).exp as number;
  const expired = await call(repo, 'GET', `/api/visa/admin/file?token=${encodeURIComponent(token)}`, Buffer.alloc(0), { cookie }, exp);
  assert.equal(expired.status, 401);
  const fresh = signFileToken('unused', now + 60_000, fileSigningKey(parseEncryptionKey(KEY)));
  const noSession = await call(repo, 'GET', `/api/visa/admin/file?token=${encodeURIComponent(fresh)}`);
  assert.equal(noSession.status, 401);
});
