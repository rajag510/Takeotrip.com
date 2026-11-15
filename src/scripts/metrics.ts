/**
 * On-device counts only. No network call, no name, no email, no dates, no document numbers.
 * The privacy page describes this. Do not add fields that identify a person.
 */
const KEY = 'takeotrip-metrics';

export function track(event: string, detail: { country?: string; step?: string; purpose?: string } = {}) {
  const allowed = ['planner_open', 'planner_step', 'planner_result', 'planner_print', 'planner_official', 'planner_help_opened'];
  if (!allowed.includes(event)) return;
  try {
    const current = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, number>;
    const id = [event, detail.country, detail.step, detail.purpose].filter(Boolean).join('|');
    current[id] = (current[id] || 0) + 1;
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* private mode */
  }
}
