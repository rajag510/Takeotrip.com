export function bootChecklist(root: HTMLElement, storageKey: string) {
  const boxes = [...root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  let saved: Record<string, boolean> = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}') as unknown;
    if (parsed && typeof parsed === 'object') saved = parsed as Record<string, boolean>;
  } catch {
    saved = {};
  }
  const write = () => {
    const next: Record<string, boolean> = {};
    for (const item of boxes) next[item.dataset.item || ''] = item.checked;
    localStorage.setItem(storageKey, JSON.stringify(next));
  };
  for (const box of boxes) {
    box.checked = Boolean(saved[box.dataset.item || '']);
    box.addEventListener('change', write);
  }
  root.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    localStorage.removeItem(storageKey);
  });
  root.querySelector<HTMLButtonElement>('[data-print]')?.addEventListener('click', () => {
    window.print();
  });
}
