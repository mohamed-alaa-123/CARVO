export type Locale = 'ar' | 'en';
export const dict = {
  ar: { tagline: 'اختار عربيتك الجاية.', brand: 'اشتري بذكاء. بيع بسهولة.', explore: 'استكشف العربيات', sell: 'بيع عربيتك', egp: 'ج.م', pending: 'قيد المراجعة', active: 'نشط' },
  en: { tagline: 'Find Your Next Drive.', brand: 'Buy Smart. Sell Easy.', explore: 'Explore Cars', sell: 'Sell Your Car', egp: 'EGP', pending: 'Pending', active: 'Active' },
} as const;
export function applyLocale(l: Locale) { document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; try { localStorage.setItem('carvo.locale', l); } catch {} } // UI preference only
export const t = (l: Locale, k: keyof typeof dict.en) => dict[l][k];
export const fmtPrice = (n: number, l: Locale) => new Intl.NumberFormat('en-US').format(n) + ' ' + t(l, 'egp');
