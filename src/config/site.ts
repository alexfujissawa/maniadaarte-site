export type Locale = 'pt' | 'ja';

export const SITE_CONFIG = {
  siteUrl: 'https://maniadaarte.digital',
  pt: {
    whatsappNumber: '817084150288',
    whatsappDisplay: '+81 70-8415-0288',
    instagramHandle: '@mania.daarte',
    instagramUrl: 'https://instagram.com/mania.daarte',
    squareClubUrl: 'https://square.link/u/K70VP5dT',
  },
  ja: {
    lineId: 'maniadaarte',
    lineUrl: 'https://line.me/ti/p/~maniadaarte',
    // Preencher apenas se futuramente migrar para uma LINE Official Account com '@' (ex: '@maniadaarte')
    lineOaId: '',
    lineConfigured: true,
    instagramHandle: '@maniadaartejp',
    instagramUrl: 'https://instagram.com/maniadaartejp',
    squareClubUrl: 'https://square.link/u/EgsfDsWg',
    squareConfigured: true,
  },
} as const;

export function buildContactUrl(locale: Locale, message: string): string {
  if (locale === 'pt') {
    return `https://wa.me/${SITE_CONFIG.pt.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  const oaId = SITE_CONFIG.ja.lineOaId.trim();
  if (oaId) {
    const normalizedId = oaId.startsWith('@') ? oaId : `@${oaId}`;
    return `https://line.me/R/oaMessage/${encodeURIComponent(normalizedId)}/?${encodeURIComponent(message)}`;
  }

  return SITE_CONFIG.ja.lineUrl;
}
