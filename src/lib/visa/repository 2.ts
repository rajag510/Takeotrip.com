import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const VISA_STATUSES = [
  'submitted',
  'under_review',
  'documents_needed',
  'applied_to_embassy',
  'processing',
  'approved',
  'rejected',
  'completed',
] as const;

export type VisaStatus = (typeof VISA_STATUSES)[number] | 'draft';

export type VisaFile = {
  id: string;
  kind: 'passport' | 'photo' | 'extra';
  path: string;
  mime: string;
  bytes: number;
  name: string;
};

export type VisaNote = { id: string; at: string; body: string; visibility: 'internal' | 'user' };
export type VisaMessage = { id: string; at: string; body: string };
export type VisaHistory = { at: string; status: VisaStatus };

export type VisaRecord = {
  id: string;
  ref: string;
  secretHash: string;
  countrySlug: string;
  countryName: string;
  status: VisaStatus;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  purgedAt: string | null;
  fullName: string;
  email: string;
  whatsapp: string;
  nationality: string;
  passportExpiry: string;
  passportNumberEnc: string;
  purpose: string;
  visaOption: string;
  depart: string;
  ret: string;
  files: VisaFile[];
  notes: VisaNote[];
  messages: VisaMessage[];
  history: VisaHistory[];
};

export type AuditEntry = { id: string; at: string; actor: string; action: string; ref: string };

export type SessionRow = { hash: string; email: string; exp: number };

export interface VisaRepository {
  insert(record: VisaRecord): Promise<void>;
  update(record: VisaRecord): Promise<void>;
  byRef(ref: string): Promise<VisaRecord | null>;
  all(): Promise<VisaRecord[]>;
  remove(ref: string): Promise<void>;
  putBytes(filePath: string, data: Buffer, mime: string): Promise<void>;
  getBytes(filePath: string): Promise<{ data: Buffer; mime: string } | null>;
  deleteBytes(filePath: string): Promise<void>;
  addAudit(entry: AuditEntry): Promise<void>;
  saveSession(session: SessionRow): Promise<void>;
  getSession(hash: string): Promise<SessionRow | null>;
  deleteSession(hash: string): Promise<void>;
}

export class MemoryRepository implements VisaRepository {
  records = new Map<string, VisaRecord>();
  files = new Map<string, { data: Buffer; mime: string }>();
  audits: AuditEntry[] = [];
  sessions = new Map<string, SessionRow>();

  async insert(record: VisaRecord) { this.records.set(record.ref, structuredClone(record)); }
  async update(record: VisaRecord) { this.records.set(record.ref, structuredClone(record)); }
  async byRef(ref: string) {
    const found = this.records.get(ref);
    return found ? structuredClone(found) : null;
  }
  async all() { return [...this.records.values()].map((item) => structuredClone(item)); }
  async remove(ref: string) { this.records.delete(ref); }
  async putBytes(filePath: string, data: Buffer, mime: string) { this.files.set(filePath, { data: Buffer.from(data), mime }); }
  async getBytes(filePath: string) {
    const found = this.files.get(filePath);
    return found ? { data: Buffer.from(found.data), mime: found.mime } : null;
  }
  async deleteBytes(filePath: string) { this.files.delete(filePath); }
  async addAudit(entry: AuditEntry) { this.audits.push(entry); }
  async saveSession(session: SessionRow) { this.sessions.set(session.hash, session); }
  async getSession(hash: string) { return this.sessions.get(hash) || null; }
  async deleteSession(hash: string) { this.sessions.delete(hash); }
}

type Disk = { records: VisaRecord[]; audits: AuditEntry[]; sessions: SessionRow[] };

export class FileRepository implements VisaRepository {
  private chain: Promise<void> = Promise.resolve();

  constructor(private dir: string) {}

  private lock<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.chain.then(fn, fn);
    this.chain = run.then(() => undefined, () => undefined);
    return run;
  }

  private async read(): Promise<Disk> {
    await mkdir(this.dir, { recursive: true });
    try {
      return JSON.parse(await readFile(path.join(this.dir, 'db.json'), 'utf8')) as Disk;
    } catch {
      return { records: [], audits: [], sessions: [] };
    }
  }

  private async write(disk: Disk) {
    await mkdir(this.dir, { recursive: true });
    await writeFile(path.join(this.dir, 'db.json'), JSON.stringify(disk));
  }

  async insert(record: VisaRecord) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.records.push(record);
      await this.write(disk);
    });
  }
  async update(record: VisaRecord) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.records = disk.records.map((item) => item.ref === record.ref ? record : item);
      await this.write(disk);
    });
  }
  async byRef(ref: string) {
    const disk = await this.read();
    return disk.records.find((item) => item.ref === ref) || null;
  }
  async all() { return (await this.read()).records; }
  async remove(ref: string) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.records = disk.records.filter((item) => item.ref !== ref);
      await this.write(disk);
    });
  }
  async putBytes(filePath: string, data: Buffer, mime: string) {
    const full = this.safePath(filePath);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
    await writeFile(`${full}.mime`, mime);
  }
  async getBytes(filePath: string) {
    const full = this.safePath(filePath);
    try {
      const data = await readFile(full);
      const mime = await readFile(`${full}.mime`, 'utf8');
      return { data, mime };
    } catch {
      return null;
    }
  }
  private safePath(filePath: string) {
    if (!filePath || filePath.includes('..') || path.isAbsolute(filePath)) throw new Error('bad file path');
    const root = path.resolve(this.dir, 'files');
    const full = path.resolve(root, filePath);
    if (!full.startsWith(root + path.sep)) throw new Error('bad file path');
    return full;
  }
  async deleteBytes(filePath: string) {
    const full = this.safePath(filePath);
    await rm(full, { force: true });
    await rm(`${full}.mime`, { force: true });
  }
  async addAudit(entry: AuditEntry) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.audits.push(entry);
      await this.write(disk);
    });
  }
  async saveSession(session: SessionRow) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.sessions = disk.sessions.filter((item) => item.hash !== session.hash);
      disk.sessions.push(session);
      await this.write(disk);
    });
  }
  async getSession(hash: string) {
    const disk = await this.read();
    return disk.sessions.find((item) => item.hash === hash) || null;
  }
  async deleteSession(hash: string) {
    await this.lock(async () => {
      const disk = await this.read();
      disk.sessions = disk.sessions.filter((item) => item.hash !== hash);
      await this.write(disk);
    });
  }
}

export function sessionHash(id: string): string {
  return createHash('sha256').update(id).digest('base64url');
}

export class SupabaseRepository implements VisaRepository {
  constructor(private url: string, private key: string) {}

  private headers(extra?: Record<string, string>, prefer?: string) {
    return {
      apikey: this.key,
      authorization: `Bearer ${this.key}`,
      'content-type': 'application/json',
      ...(prefer ? { prefer } : {}),
      ...extra,
    };
  }

  async insert(record: VisaRecord) {
    const response = await fetch(`${this.url}/rest/v1/visa_records`, {
      method: 'POST',
      headers: this.headers(undefined, 'return=minimal'),
      body: JSON.stringify({ ref: record.ref, record, created_at: record.createdAt }),
    });
    if (!response.ok) throw new Error('storage insert failed');
  }
  async update(record: VisaRecord) {
    const response = await fetch(`${this.url}/rest/v1/visa_records?ref=eq.${encodeURIComponent(record.ref)}`, {
      method: 'PATCH',
      headers: this.headers(undefined, 'return=minimal'),
      body: JSON.stringify({ record }),
    });
    if (!response.ok) throw new Error('storage update failed');
  }
  async byRef(ref: string) {
    const response = await fetch(`${this.url}/rest/v1/visa_records?ref=eq.${encodeURIComponent(ref)}&select=record`, { headers: this.headers() });
    if (!response.ok) throw new Error('storage read failed');
    const rows = await response.json() as { record: VisaRecord }[];
    return rows[0]?.record || null;
  }
  async all() {
    const response = await fetch(`${this.url}/rest/v1/visa_records?select=record&order=created_at.desc`, { headers: this.headers() });
    if (!response.ok) throw new Error('storage list failed');
    const rows = await response.json() as { record: VisaRecord }[];
    return rows.map((row) => row.record);
  }
  async remove(ref: string) {
    const response = await fetch(`${this.url}/rest/v1/visa_records?ref=eq.${encodeURIComponent(ref)}`, { method: 'DELETE', headers: this.headers() });
    if (!response.ok) throw new Error('storage delete failed');
  }
  async putBytes(filePath: string, data: Buffer, mime: string) {
    const response = await fetch(`${this.url}/storage/v1/object/visa-documents/${filePath}`, {
      method: 'POST',
      headers: { apikey: this.key, authorization: `Bearer ${this.key}`, 'content-type': mime, 'x-upsert': 'true' },
      body: data,
    });
    if (!response.ok) throw new Error('file upload failed');
  }
  async getBytes(filePath: string) {
    const response = await fetch(`${this.url}/storage/v1/object/visa-documents/${filePath}`, {
      headers: { apikey: this.key, authorization: `Bearer ${this.key}` },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('file read failed');
    const data = Buffer.from(await response.arrayBuffer());
    return { data, mime: response.headers.get('content-type') || 'application/octet-stream' };
  }
  async deleteBytes(filePath: string) {
    await fetch(`${this.url}/storage/v1/object/visa-documents/${filePath}`, {
      method: 'DELETE',
      headers: { apikey: this.key, authorization: `Bearer ${this.key}` },
    });
  }
  async addAudit(entry: AuditEntry) {
    const response = await fetch(`${this.url}/rest/v1/visa_audit`, {
      method: 'POST',
      headers: this.headers(undefined, 'return=minimal'),
      body: JSON.stringify(entry),
    });
    if (!response.ok) throw new Error('audit write failed');
  }
  async saveSession(session: SessionRow) {
    await fetch(`${this.url}/rest/v1/visa_sessions?hash=eq.${encodeURIComponent(session.hash)}`, { method: 'DELETE', headers: this.headers() });
    const response = await fetch(`${this.url}/rest/v1/visa_sessions`, {
      method: 'POST',
      headers: this.headers(undefined, 'return=minimal'),
      body: JSON.stringify(session),
    });
    if (!response.ok) throw new Error('session write failed');
  }
  async getSession(hash: string) {
    const response = await fetch(`${this.url}/rest/v1/visa_sessions?hash=eq.${encodeURIComponent(hash)}&select=hash,email,exp`, { headers: this.headers() });
    if (!response.ok) return null;
    const rows = await response.json() as SessionRow[];
    return rows[0] || null;
  }
  async deleteSession(hash: string) {
    await fetch(`${this.url}/rest/v1/visa_sessions?hash=eq.${encodeURIComponent(hash)}`, { method: 'DELETE', headers: this.headers() });
  }
}
