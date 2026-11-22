import type { VisaRecord, VisaRepository } from './repository.js';

const CLOSED = new Set(['completed', 'rejected']);

/** Drop documents and personal fields after N days. Keep ref, country, status history, and the audit row. */
export async function retainApplications(repo: VisaRepository, retentionDays: number, now = Date.now()): Promise<string[]> {
  const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
  const purged: string[] = [];
  for (const record of await repo.all()) {
    if (record.purgedAt || !CLOSED.has(record.status) || !record.closedAt) continue;
    if (Date.parse(record.closedAt) > cutoff) continue;
    for (const file of record.files) await repo.deleteBytes(file.path);
    const blank: VisaRecord = {
      ...record,
      fullName: '',
      email: '',
      whatsapp: '',
      nationality: '',
      passportExpiry: '',
      passportNumberEnc: '',
      depart: '',
      ret: '',
      purpose: '',
      files: [],
      notes: [],
      messages: [],
      purgedAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
    };
    await repo.update(blank);
    await repo.addAudit({
      id: `audit-${record.ref}-purge`,
      at: blank.purgedAt,
      actor: 'retention',
      action: 'purged_pii',
      ref: record.ref,
    });
    purged.push(record.ref);
  }
  return purged;
}
