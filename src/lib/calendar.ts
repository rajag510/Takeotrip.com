export type DayFare = { date: string; price: number; changes: number };

function dayOf(value: unknown): string {
  if (typeof value !== 'string') return '';
  const day = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '';
}

/** Cheapest figure per day from month-matrix (`depart_date`/`value`) or prices_for_dates (`departure_at`/`price`). */
export function lowestByDay(rows: unknown): DayFare[] {
  if (!Array.isArray(rows)) return [];
  const best = new Map<string, DayFare>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const item = row as {
      depart_date?: unknown;
      departure_at?: unknown;
      value?: unknown;
      price?: unknown;
      number_of_changes?: unknown;
    };
    const date = dayOf(item.depart_date) || dayOf(item.departure_at);
    const price = typeof item.value === 'number' ? item.value : typeof item.price === 'number' ? item.price : Number.NaN;
    if (!date || !Number.isFinite(price) || price <= 0) continue;
    const changes = typeof item.number_of_changes === 'number' ? item.number_of_changes : 0;
    const prev = best.get(date);
    if (!prev || price < prev.price) best.set(date, { date, price, changes });
  }
  return [...best.values()].sort((a, b) => a.date.localeCompare(b.date));
}
