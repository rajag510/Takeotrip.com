/** Profile URLs. Leave href empty until a real profile URL is supplied. Empty entries are not rendered. */
export type SocialLink = {
  name: 'Instagram' | 'Facebook' | 'X' | 'YouTube' | 'LinkedIn' | 'WhatsApp';
  href: string;
};

export const socialLinks: SocialLink[] = [
  { name: 'Instagram', href: '' },
  { name: 'Facebook', href: '' },
  { name: 'X', href: '' },
  { name: 'YouTube', href: '' },
  { name: 'LinkedIn', href: '' },
  { name: 'WhatsApp', href: '' },
];

export function visibleSocials(links: SocialLink[] = socialLinks): SocialLink[] {
  return links.filter((item) => item.href.trim().length > 0);
}
