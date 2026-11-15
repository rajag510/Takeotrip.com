import metrics from './brand.metrics.json' with { type: 'json' };

/** Single swap point for the wordmarks. Replace the source PNGs and run `npm run brand`. */
export const brand = {
  name: 'Takeotrip.com',
  color: '#1A1F71',
  accent: '#2F6BFF',
  ratio: metrics.ratio,
  /** Navy wordmark. Use on white and light surfaces. */
  colorLogo: metrics.colorLogo,
  /** White wordmark. Use only on navy bars and the navy footer. */
  whiteLogo: metrics.whiteLogo,
  mark: metrics.mark,
  og: metrics.og,
} as const;

export function logoBox(height: number) {
  return { width: Math.round(height * brand.ratio), height };
}
