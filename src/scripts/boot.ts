function richMotion(): boolean {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = window.matchMedia('(min-width: 1100px)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const memory = nav.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return !reduce && wide && fine && memory > 4 && cores >= 4 && nav.connection?.saveData !== true;
}

export function bootMotion() {
  if (!richMotion()) return;
  const start = () => {
    void import('./motion').then((mod) => mod.startMotion());
    void import('./sky').then((mod) => mod.startSky());
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => start(), { timeout: 1800 });
  else window.addEventListener('load', () => window.setTimeout(start, 500), { once: true });
}
