import { supabase } from '../lib/supabase';
export type Comp = { model_id: number; year: number; price_egp: number; mileage_km: number; view_count: number };
let cache: Promise<Comp[]> | null = null;
export const getMarket = (): Promise<Comp[]> => (cache ??= supabase.from('cars').select('model_id,year,price_egp,mileage_km,view_count').eq('status', 'active').limit(1000).then((r: any) => r.data ?? []));
export const median = (a: number[]) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const compsFor = (m: Comp[], model_id: number, year: number) => m.filter(c => c.model_id === model_id && Math.abs(c.year - year) <= 2);
/** Compares an asking price with the median of similar active listings (same model, year ±2). Needs ≥2 comparables. */
export function priceLabel(price: number, comps: Comp[]) { if (comps.length < 2) return null; const med = median(comps.map(c => c.price_egp)); const r = price / med; return { median: med, ratio: r, label: (r <= 0.92 ? 'below' : r <= 1.08 ? 'fair' : 'above') as 'below' | 'fair' | 'above' }; }
export const TAG = { fair: ['سعر عادل', 'Fair price'], below: ['أقل من السوق', 'Below market'], above: ['أعلى من السوق', 'Above market'] } as const;
export const PAINT = { original: 1, repaint: 0.96, accident: 0.88 } as const;
export function valuate(comps: Comp[], km: number, paint: keyof typeof PAINT) {
  if (comps.length < 2) return null; const med = median(comps.map(c => c.price_egp)); const avgKm = comps.reduce((a, c) => a + c.mileage_km, 0) / comps.length;
  const kmF = Math.min(1.1, Math.max(0.9, 1 + ((avgKm - km) / Math.max(avgKm, 1)) * 0.1)); const mid = Math.round(med * kmF * PAINT[paint]);
  const views = comps.reduce((a, c) => a + c.view_count, 0) / comps.length;
  return { mid, low: Math.round(mid * 0.95), high: Math.round(mid * 1.05), n: comps.length, kmVsAvg: km <= avgKm ? 'below' : 'above', demand: views >= 100 ? 'high' : views >= 50 ? 'mid' : 'low' } as const;
}
