import { applicationOptions, visaCountries } from '../visa.js';
import { visaPricing } from '../../data/visa/pricing.js';
import { decryptString, encryptString, hashSecret, parseEncryptionKey, randomToken, secretsMatch, verifyPassword } from './crypto.js';
import { inspectUpload } from './files.js';
import { createNotifier, whatsappChatLink, type Notifier } from './notify.js';
import { retainApplications } from './retain.js';
import { FileRepository, MemoryRepository, SupabaseRepository, sessionHash, VISA_STATUSES, type VisaRecord, type VisaRepository, type VisaStatus } from './repository.js';
import { fileSigningKey, signFileToken, verifyFileToken } from './signed-url.js';
import { verifyTotp } from './totp.js';
import { HttpError, listAsAdmin, viewAsAdmin, viewAsApplicant } from './access.js';
import { allowedOrigin } from '../cors.js';
import { allow } from '../limit.js';
import { cronAuthorized, hostedRuntime } from '../runtime.js';

export type VisaRequest = {
  method: string;
  url: string;
  headers: Record<string, string | undefined>;
  body: Buffer;
  ip: string;
};

export type VisaResponse = {
  status: number;
  headers: Record<string, string>;
  cookies?: string[];
  body?: unknown;
  raw?: Buffer;
};

const SESSION_MS = 30 * 60 * 1000;
const PURPOSES = new Set(['tourist', 'business', 'student', 'transit']);

let singleton: VisaRepository | null = null;

export function getVisaRepository(): VisaRepository {
  if (singleton) return singleton;
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (url && key) {
    singleton = new SupabaseRepository(url, key);
    return singleton;
  }
  if (hostedRuntime() || process.env.VISA_REQUIRE_SUPABASE === '1') {
    throw new Error('Supabase is required to store visa documents in production');
  }
  singleton = new FileRepository(process.env.VISA_DATA_DIR || '.data/visa-private');
  return singleton;
}

export function setVisaRepository(repo: VisaRepository | null) {
  singleton = repo;
}

function key(): Buffer {
  const raw = process.env.VISA_ENCRYPTION_KEY || '';
  if (!raw) throw new HttpError(503, 'Visa applications are not open yet. The encryption key is not set.');
  return parseEncryptionKey(raw);
}

function originAllowed(headers: Record<string, string | undefined>): boolean {
  const origin = headers.origin || headers.Origin || '';
  if (!origin) return false;
  return Boolean(allowedOrigin(origin));
}

function json(status: number, body: unknown, cookies?: string[], extra?: Record<string, string>): VisaResponse {
  return {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra },
    cookies,
    body,
  };
}

async function gate(ip: string, bucket: string, max: number, now: number): Promise<VisaResponse | null> {
  const result = await allow(`visa-${bucket}:${ip}`, max, 3600, now);
  if (result.ok) return null;
  return json(429, { ok: false, message: 'Too many requests from this network. Try again later.' }, undefined, {
    'retry-after': String(result.retryAfter),
    'x-rate-limit-scope': result.scope,
  });
}

async function sessionFrom(repo: VisaRepository, headers: Record<string, string | undefined>, now: number) {
  const cookie = headers.cookie || headers.Cookie || '';
  const match = cookie.match(/(?:^|;\s*)visa_admin=([^;]+)/);
  if (!match) return null;
  const row = await repo.getSession(sessionHash(decodeURIComponent(match[1])));
  if (!row || row.exp <= now) return null;
  return row;
}

function cookie(id: string, secure: boolean) {
  const parts = [`visa_admin=${encodeURIComponent(id)}`, 'HttpOnly', 'SameSite=Strict', 'Path=/', `Max-Age=${SESSION_MS / 1000}`];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function clearCookie(secure: boolean) {
  const parts = ['visa_admin=', 'HttpOnly', 'SameSite=Strict', 'Path=/', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

async function notifyStatus(notifier: Notifier, record: VisaRecord, secret: string | null, site: string, text: string) {
  const link = secret ? `${site}/visa/track/${record.ref}?k=${secret}` : `${site}/visa/track/${record.ref}`;
  await notifier.email({
    to: record.email,
    subject: `Takeotrip visa ${record.ref}: ${record.status.replaceAll('_', ' ')}`,
    text: `${text}\n\nTrack: ${link}\n\nTakeotrip files this with the official channel. We are not a government agency.`,
  });
  if (record.whatsapp && notifier.whatsappEnabled()) {
    await notifier.whatsapp(record.whatsapp, `Takeotrip ${record.ref}: ${text}`);
  }
}

export async function handleVisa(request: VisaRequest, repo?: VisaRepository | null, now = Date.now()): Promise<VisaResponse> {
  const url = new URL(request.url, 'https://takeotrip.com');
  const route = url.pathname.replace(/^\/api\/visa\/?/, '');
  const site = (process.env.SITE_URL || '').replace(/\/$/, '');
  const host = request.headers.host || request.headers.Host || '';
  const forwarded = (request.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const secure = forwarded === 'https' || (!host.startsWith('127.0.0.1') && !host.startsWith('localhost') && site.startsWith('https://'));
  const notifier = createNotifier();
  try {
    const store = repo ?? getVisaRepository();
    repo = store;
    if (request.method === 'POST' && route !== 'retain') {
      const header = (request.headers['x-takeotrip-request'] || '').toLowerCase();
      if (header !== 'visa') return json(403, { ok: false, message: 'Blocked' });
      if (!originAllowed(request.headers)) {
        return json(403, { ok: false, message: 'Blocked' });
      }
    }
    if (route === 'apply' && request.method === 'POST') {
      const applyGate = await gate(request.ip, 'apply', 8, now);
      if (applyGate) return applyGate;
      const input = JSON.parse(request.body.toString('utf8') || '{}') as Record<string, unknown>;
      if (String(input.website || '').trim()) return json(400, { ok: false, message: 'Could not submit' });
      await assertTurnstile(String(input.turnstile || ''), request.ip);
      if (input.consent !== true) return json(400, { ok: false, message: 'Consent is required' });
      const country = visaCountries.find((item) => item.slug === String(input.countrySlug || ''));
      if (!country || country.service !== 'live') return json(400, { ok: false, message: 'Visa filing is not open for this country yet' });
      const visaOption = String(input.visaOption || '').trim();
      if (!applicationOptions(country).some((item) => item.name === visaOption)) {
        return json(400, { ok: false, message: 'Choose a visa option that needs an application' });
      }
      const fullName = String(input.fullName || '').trim().slice(0, 120);
      const email = String(input.email || '').trim().toLowerCase();
      const nationality = String(input.nationality || 'Indian').trim().slice(0, 60);
      const passportNumber = String(input.passportNumber || '').trim().toUpperCase();
      const passportExpiry = String(input.passportExpiry || '');
      const depart = String(input.depart || '');
      const ret = String(input.ret || '');
      const purpose = String(input.purpose || '');
      const whatsapp = String(input.whatsapp || '').replace(/\D/g, '').slice(0, 15);
      if (whatsapp && whatsapp.length < 8) return json(400, { ok: false, message: 'WhatsApp number should be digits with country code' });
      if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { ok: false, message: 'Name and email are required' });
      if (!/^[A-Z0-9]{6,12}$/.test(passportNumber)) return json(400, { ok: false, message: 'Passport number should be 6 to 12 letters or digits' });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(passportExpiry) || passportExpiry < new Date(now).toISOString().slice(0, 10)) {
        return json(400, { ok: false, message: 'Passport expiry must be a future date' });
      }
      if (!PURPOSES.has(purpose) || !/^\d{4}-\d{2}-\d{2}$/.test(depart)) return json(400, { ok: false, message: 'Purpose and departure date are required' });
      const secret = randomToken();
      const ref = `VT-${randomToken(6).replace(/[-_]/g, 'x').slice(0, 8).toUpperCase()}`;
      const record: VisaRecord = {
        id: randomToken(16),
        ref,
        secretHash: hashSecret(secret),
        countrySlug: country.slug,
        countryName: country.name,
        status: 'draft',
        createdAt: new Date(now).toISOString(),
        updatedAt: new Date(now).toISOString(),
        closedAt: null,
        purgedAt: null,
        fullName,
        email,
        whatsapp,
        nationality: nationality || 'Indian',
        passportExpiry,
        passportNumberEnc: encryptString(passportNumber, key()),
        purpose,
        visaOption,
        depart,
        ret: /^\d{4}-\d{2}-\d{2}$/.test(ret) ? ret : '',
        files: [],
        notes: [],
        messages: [],
        history: [],
      };
      await repo.insert(record);
      await repo.addAudit({ id: randomToken(8), at: record.createdAt, actor: 'applicant', action: 'draft_created', ref });
      return json(200, { ok: true, ref, secret });
    }
    if (route === 'upload' && request.method === 'POST') {
      const uploadGate = await gate(request.ip, 'upload', 20, now);
      if (uploadGate) return uploadGate;
      if (hostedRuntime() && process.env.VISA_ALLOW_UNSCANNED_UPLOADS !== '1') {
        return json(503, { ok: false, message: 'Document upload is closed until a malware scanner is configured.' });
      }
      const ref = String(request.headers['x-visa-ref'] || '');
      const secret = String(request.headers['x-visa-secret'] || '');
      const kind = String(request.headers['x-visa-kind'] || '') as 'passport' | 'photo' | 'extra';
      const mime = String(request.headers['x-visa-mime'] || '');
      const record = await repo.byRef(ref);
      if (!record || !secretsMatch(secret, record.secretHash)) return json(404, { ok: false, message: 'Application not found' });
      const allowed = record.status === 'draft' ? ['passport', 'photo'] : record.status === 'documents_needed' ? ['extra'] : [];
      if (!allowed.includes(kind)) return json(400, { ok: false, message: 'This upload is not open' });
      const checked = inspectUpload(request.body, mime, kind === 'photo' ? 'photo' : 'passport');
      const previous = record.files.filter((file) => file.kind === kind && kind !== 'extra');
      for (const file of previous) await repo.deleteBytes(file.path);
      const filePath = `${record.id}/${kind}-${randomToken(8)}`;
      await repo.putBytes(filePath, checked.data, checked.mime);
      record.files = record.files.filter((file) => file.kind !== kind || kind === 'extra');
      record.files.push({ id: randomToken(6), kind, path: filePath, mime: checked.mime, bytes: checked.data.length, name: kind });
      record.updatedAt = new Date(now).toISOString();
      await repo.update(record);
      return json(200, { ok: true });
    }
    if (route === 'submit' && request.method === 'POST') {
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { ref?: string; secret?: string; consent?: boolean };
      if (input.consent !== true) return json(400, { ok: false, message: 'Consent is required' });
      const record = await repo.byRef(String(input.ref || ''));
      if (!record || !secretsMatch(String(input.secret || ''), record.secretHash) || record.status !== 'draft') {
        return json(404, { ok: false, message: 'Application not found' });
      }
      if (!record.files.some((file) => file.kind === 'passport') || !record.files.some((file) => file.kind === 'photo')) {
        return json(400, { ok: false, message: 'Passport scan and photo are both required' });
      }
      record.status = 'submitted';
      record.history.push({ at: new Date(now).toISOString(), status: 'submitted' });
      record.updatedAt = record.history.at(-1)!.at;
      await repo.update(record);
      await repo.addAudit({ id: randomToken(8), at: record.updatedAt, actor: 'applicant', action: 'submitted', ref: record.ref });
      const track = `${site || ''}/visa/track/${record.ref}?k=${input.secret}`;
      await notifier.email({
        to: record.email,
        subject: `Takeotrip received ${record.ref}`,
        text: `We received your ${record.countryName} visa request.\n\nThis link is the only way to track it. Save it.\n${track}\n\nTakeotrip will file with the official channel. We are not a government agency.`,
      });
      return json(200, { ok: true, ref: record.ref, trackPath: `/visa/track/${record.ref}?k=${input.secret}` });
    }
    if (route === 'track' && request.method === 'GET') {
      const view = await viewAsApplicant(repo, url.searchParams.get('ref') || '', url.searchParams.get('k') || '');
      if (!view) return json(404, { ok: false, message: 'Application not found' });
      return json(200, { ok: true, application: view });
    }
    if (route === 'track/delete' && request.method === 'POST') {
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { ref?: string; secret?: string };
      const record = await repo.byRef(String(input.ref || ''));
      if (!record || !secretsMatch(String(input.secret || ''), record.secretHash)) return json(404, { ok: false, message: 'Application not found' });
      for (const file of record.files) await repo.deleteBytes(file.path);
      record.files = [];
      record.fullName = '';
      record.email = '';
      record.whatsapp = '';
      record.nationality = '';
      record.passportExpiry = '';
      record.passportNumberEnc = '';
      record.depart = '';
      record.ret = '';
      record.notes = [];
      record.messages = [];
      record.purgedAt = new Date(now).toISOString();
      record.updatedAt = record.purgedAt;
      await repo.update(record);
      await repo.addAudit({ id: randomToken(8), at: record.purgedAt, actor: 'applicant', action: 'user_deleted', ref: record.ref });
      return json(200, { ok: true });
    }
    if (route === 'admin/login' && request.method === 'POST') {
      const loginGate = await gate(request.ip, 'login', 8, now);
      if (loginGate) return loginGate;
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { email?: string; password?: string; totp?: string; website?: string };
      if (String(input.website || '').trim()) return json(400, { ok: false, message: 'Could not sign in' });
      const emails = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
      const hash = process.env.ADMIN_PASSWORD_HASH || '';
      const totpSecret = process.env.ADMIN_TOTP_SECRET || '';
      if (!emails.length || !hash || !totpSecret) return json(503, { ok: false, message: 'Admin sign-in is not configured' });
      const email = String(input.email || '').trim().toLowerCase();
      if (!emails.includes(email) || !verifyPassword(String(input.password || ''), hash) || !verifyTotp(totpSecret, String(input.totp || ''), now)) {
        return json(401, { ok: false, message: 'Email, password, or code was not accepted' });
      }
      const id = randomToken(32);
      await repo.saveSession({ hash: sessionHash(id), email, exp: now + SESSION_MS });
      await repo.addAudit({ id: randomToken(8), at: new Date(now).toISOString(), actor: email, action: 'login', ref: '' });
      return json(200, { ok: true }, [cookie(id, secure)]);
    }
    if (route === 'admin/logout' && request.method === 'POST') {
      const current = await sessionFrom(repo, request.headers, now);
      if (current) await repo.deleteSession(current.hash);
      return json(200, { ok: true }, [clearCookie(secure)]);
    }
    if (route === 'admin/me' && request.method === 'GET') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false });
      current.exp = now + SESSION_MS;
      await repo.saveSession(current);
      return json(200, { ok: true, email: current.email });
    }
    if (route === 'admin/applications' && request.method === 'GET') {
      const current = await sessionFrom(repo, request.headers, now);
      const rows = await listAsAdmin(repo, current, now);
      const status = url.searchParams.get('status') || '';
      const q = (url.searchParams.get('q') || '').toLowerCase();
      return json(200, {
        ok: true,
        applications: rows.filter((row) => (!status || row.status === status) && (!q || `${row.ref} ${row.email} ${row.fullName}`.toLowerCase().includes(q))),
      });
    }
    const adminDetail = route.match(/^admin\/applications\/([^/]+)$/);
    if (adminDetail && request.method === 'GET') {
      const current = await sessionFrom(repo, request.headers, now);
      const ref = decodeURIComponent(adminDetail[1]);
      const detail = await viewAsAdmin(repo, ref, current, (enc) => decryptString(enc, key()), now);
      await repo.addAudit({ id: randomToken(8), at: new Date(now).toISOString(), actor: current?.email || 'admin', action: 'viewed', ref });
      const signing = fileSigningKey(key());
      const files = detail.files.map((file) => ({
        id: file.id,
        kind: file.kind,
        name: file.name,
        url: `/api/visa/admin/file?token=${signFileToken(file.path, now + 60_000, signing)}`,
      }));
      const chat = whatsappChatLink(detail.whatsapp);
      return json(200, {
        ok: true,
        application: {
          ref: detail.ref,
          countryName: detail.countryName,
          status: detail.status,
          fullName: detail.fullName,
          email: detail.email,
          whatsapp: detail.whatsapp,
          whatsappChat: chat,
          nationality: detail.nationality,
          passportExpiry: detail.passportExpiry,
          passportNumber: detail.passportNumber,
          purpose: detail.purpose,
          visaOption: detail.visaOption,
          depart: detail.depart,
          ret: detail.ret,
          history: detail.history,
          notes: detail.notes,
          messages: detail.messages,
          files,
          purgedAt: detail.purgedAt,
        },
      });
    }
    if (route === 'admin/file' && request.method === 'GET') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false, message: 'Sign in required' });
      const filePath = verifyFileToken(url.searchParams.get('token') || '', fileSigningKey(key()), now);
      if (!filePath) return json(401, { ok: false, message: 'Link expired' });
      const file = await repo.getBytes(filePath);
      if (!file) return json(404, { ok: false, message: 'File missing' });
      return {
        status: 200,
        headers: {
          'content-type': file.mime,
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'content-disposition': 'attachment; filename="visa-document"',
        },
        raw: file.data,
      };
    }
    const statusRoute = route.match(/^admin\/applications\/([^/]+)\/status$/);
    if (statusRoute && request.method === 'POST') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false });
      const ref = decodeURIComponent(statusRoute[1]);
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { status?: string };
      if (!VISA_STATUSES.includes(input.status as VisaStatus)) return json(400, { ok: false, message: 'Unknown status' });
      const record = await repo.byRef(ref);
      if (!record) return json(404, { ok: false });
      record.status = input.status as VisaStatus;
      const at = new Date(now).toISOString();
      record.history.push({ at, status: record.status });
      record.updatedAt = at;
      if (record.status === 'completed' || record.status === 'rejected') record.closedAt = at;
      await repo.update(record);
      await repo.addAudit({ id: randomToken(8), at, actor: current.email, action: `status_${record.status}`, ref });
      await notifyStatus(notifier, record, null, site, `Status is now ${record.status.replaceAll('_', ' ')}. Open the tracking link you saved.`);
      return json(200, { ok: true });
    }
    const noteRoute = route.match(/^admin\/applications\/([^/]+)\/notes$/);
    if (noteRoute && request.method === 'POST') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false });
      const record = await repo.byRef(decodeURIComponent(noteRoute[1]));
      if (!record) return json(404, { ok: false });
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { body?: string; visibility?: string };
      const body = String(input.body || '').trim().slice(0, 2000);
      if (!body) return json(400, { ok: false, message: 'Note is empty' });
      const visibility = input.visibility === 'user' ? 'user' : 'internal';
      record.notes.push({ id: randomToken(6), at: new Date(now).toISOString(), body, visibility });
      record.updatedAt = record.notes.at(-1)!.at;
      await repo.update(record);
      await repo.addAudit({ id: randomToken(8), at: record.updatedAt, actor: current.email, action: `note_${visibility}`, ref: record.ref });
      return json(200, { ok: true });
    }
    const messageRoute = route.match(/^admin\/applications\/([^/]+)\/message$/);
    if (messageRoute && request.method === 'POST') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false });
      const record = await repo.byRef(decodeURIComponent(messageRoute[1]));
      if (!record || record.purgedAt) return json(404, { ok: false });
      const input = JSON.parse(request.body.toString('utf8') || '{}') as { body?: string };
      const body = String(input.body || '').trim().slice(0, 2000);
      if (!body) return json(400, { ok: false, message: 'Message is empty' });
      record.messages.push({ id: randomToken(6), at: new Date(now).toISOString(), body });
      record.updatedAt = record.messages.at(-1)!.at;
      await repo.update(record);
      await notifier.email({ to: record.email, subject: `Message about ${record.ref}`, text: body });
      if (record.whatsapp && notifier.whatsappEnabled()) await notifier.whatsapp(record.whatsapp, body);
      await repo.addAudit({ id: randomToken(8), at: record.updatedAt, actor: current.email, action: 'message', ref: record.ref });
      return json(200, { ok: true, whatsappChat: whatsappChatLink(record.whatsapp) });
    }
    if (adminDetail && request.method === 'DELETE') {
      const current = await sessionFrom(repo, request.headers, now);
      if (!current) return json(401, { ok: false });
      const ref = decodeURIComponent(adminDetail[1]);
      const record = await repo.byRef(ref);
      if (!record) return json(404, { ok: false });
      for (const file of record.files) await repo.deleteBytes(file.path);
      await repo.remove(ref);
      await repo.addAudit({ id: randomToken(8), at: new Date(now).toISOString(), actor: current.email, action: 'deleted', ref });
      return json(200, { ok: true });
    }
    if (route === 'retain' && (request.method === 'POST' || request.method === 'GET')) {
      if (!cronAuthorized(request.headers)) return json(401, { ok: false });
      const days = Number(process.env.VISA_RETENTION_DAYS || visaPricing.retentionDays) || 30;
      const refs = await retainApplications(repo, days, now);
      return json(200, { ok: true, purged: refs });
    }
    return json(404, { ok: false, message: 'Not found' });
  } catch (error) {
    if (error instanceof HttpError) return json(error.status, { ok: false, message: error.message });
    if (error instanceof Error && /file must|photo must|passport scan|image dimensions|unrecognised|declared type/.test(error.message)) {
      return json(400, { ok: false, message: error.message });
    }
    if (error instanceof Error && error.message.startsWith('Supabase is required')) {
      return json(503, { ok: false, message: error.message });
    }
    console.error('[visa] request failed');
    return json(500, { ok: false, message: 'Something went wrong' });
  }
}

async function assertTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY || '';
  if (!secret) return;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const result = await response.json() as { success?: boolean };
  if (!result.success) throw new HttpError(400, 'Captcha was not accepted');
}
