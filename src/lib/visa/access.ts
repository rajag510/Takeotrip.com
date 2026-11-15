import { secretsMatch } from './crypto.js';
import type { SessionRow, VisaRecord, VisaRepository } from './repository.js';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function assertAdmin(session: SessionRow | null, now = Date.now()) {
  if (!session || session.exp <= now) throw new HttpError(401, 'Sign in required');
}

/** Applicant view never includes the passport number or storage paths. */
export async function viewAsApplicant(repo: VisaRepository, ref: string, secret: string) {
  const record = await repo.byRef(ref);
  if (!record || record.purgedAt || record.status === 'draft') return null;
  if (!secretsMatch(secret, record.secretHash)) return null;
  return {
    ref: record.ref,
    countryName: record.countryName,
    countrySlug: record.countrySlug,
    status: record.status,
    history: record.history,
    fullName: record.fullName,
    email: record.email,
    purpose: record.purpose,
    visaOption: record.visaOption,
    depart: record.depart,
    ret: record.ret,
    notes: record.notes.filter((note) => note.visibility === 'user'),
    messages: record.messages,
    files: record.files.map((file) => ({ id: file.id, kind: file.kind, name: file.name })),
    canUpload: record.status === 'documents_needed',
  };
}

export async function viewAsAdmin(repo: VisaRepository, ref: string, session: SessionRow | null, decrypt: (enc: string) => string, now = Date.now()) {
  assertAdmin(session, now);
  const record = await repo.byRef(ref);
  if (!record) throw new HttpError(404, 'Not found');
  let passportNumber = '';
  if (record.passportNumberEnc) {
    try { passportNumber = decrypt(record.passportNumberEnc); } catch { passportNumber = ''; }
  }
  return { ...record, passportNumber };
}

export async function listAsAdmin(repo: VisaRepository, session: SessionRow | null, now = Date.now()) {
  assertAdmin(session, now);
  const rows = await repo.all();
  return rows
    .filter((row) => row.status !== 'draft')
    .map((row) => ({
      ref: row.ref,
      countryName: row.countryName,
      status: row.status,
      fullName: row.fullName,
      email: row.email,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
}
