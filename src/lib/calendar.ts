export type DayFare = { date: string; price: number; changes: number };

export function lowestByDay(rows: unknown): DayFare[] {
  if (!Array.isArray(rows)) return [];
  const best = new Map<string, DayFare>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const item = row as { depart_date?: unknown; value?: unknown; number_of_changes?: unknown };
    const date = typeof item.depart_date === 'string' ? item.depart_date : '';
    const price = typeof item.value === 'number' ? item.value : Number.NaN;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(price) || price <= 0) continue;
    const changes = typeof item.number_of_changes === 'number' ? item.number_of_changes : 0;
    const prev = best.get(date);
    if (!prev || price < prev.price) best.set(date, { date, price, changes });
  }
  return [...best.values()].sort((a, b) => a.date.localeCompare(b.date));
}
