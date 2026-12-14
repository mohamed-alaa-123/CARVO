import { describe, it, expect, vi } from 'vitest';
vi.mock('../src/lib/supabase', () => ({ supabase: {} }));
import { ListingSchema, validateImage } from '../src/services/listings'; import { CarFilters } from '../src/services/cars'; import { RegisterSchema, LoginSchema, normPhone } from '../src/services/auth'; import { fmtPrice } from '../src/i18n';
const ok = { brand_id: 1, model_id: 1, year: 2020, mileage_km: 50000, transmission: 'automatic', fuel: 'petrol', body_type: 'sedan', condition: 'good', price_egp: 500000, negotiable: true, contact_name: 'Ahmed', contact_phone: '01012345678', city: 'Cairo' };
describe('form validation', () => {
  it('accepts a valid listing', () => expect(ListingSchema.safeParse(ok).success).toBe(true));
  it('rejects negative price, bad phone, future year', () => { for (const bad of [{ price_egp: -1 }, { contact_phone: 'abc' }, { year: 2100 }]) expect(ListingSchema.safeParse({ ...ok, ...bad }).success).toBe(false); });
  it('register needs strong password', () => { expect(RegisterSchema.safeParse({ fullName: 'Ali', phone: '01012345678', password: 'short' }).success).toBe(false); expect(RegisterSchema.safeParse({ fullName: 'Ali', phone: '01012345678', password: 'longenough1' }).success).toBe(true); });
  it('login needs a valid Egyptian mobile', () => { expect(LoginSchema.safeParse({ phone: 'x', password: 'y' }).success).toBe(false); expect(normPhone('01012345678')).toBe('+201012345678'); expect(normPhone('12345')).toBeNull(); });
});
describe('uploads', () => { it('restricts type and size', () => { expect(validateImage({ type: 'image/png', size: 1000 })).toBe(true); expect(validateImage({ type: 'application/pdf', size: 1000 })).toBe(false); expect(validateImage({ type: 'image/jpeg', size: 6 * 1024 * 1024 })).toBe(false); }); });
describe('filters & i18n', () => { it('defaults', () => { const f = CarFilters.parse({}); expect(f.sort).toBe('newest'); expect(f.page).toBe(1); }); it('rejects bad sort', () => expect(CarFilters.safeParse({ sort: 'x' }).success).toBe(false)); it('formats EGP', () => expect(fmtPrice(450000, 'en')).toContain('EGP')); });
import { valuate, priceLabel, median } from '../src/services/valuation';
const mk = (p: number, km = 50000, v = 60) => ({ model_id: 1, year: 2020, price_egp: p, mileage_km: km, view_count: v });
describe('valuation', () => {
  it('median', () => { expect(median([1, 3, 2])).toBe(2); expect(median([1, 2, 3, 4])).toBe(2.5); });
  it('needs 2 comparables', () => { expect(valuate([mk(500000)], 40000, 'original')).toBeNull(); expect(priceLabel(500000, [mk(500000)])).toBeNull(); });
  it('range brackets the midpoint and accident lowers it', () => { const c = [mk(480000), mk(520000)]; const a = valuate(c, 50000, 'original')!, b = valuate(c, 50000, 'accident')!; expect(a.low).toBeLessThan(a.mid); expect(a.high).toBeGreaterThan(a.mid); expect(b.mid).toBeLessThan(a.mid); });
  it('labels prices', () => { const c = [mk(480000), mk(520000)]; expect(priceLabel(400000, c)!.label).toBe('below'); expect(priceLabel(500000, c)!.label).toBe('fair'); expect(priceLabel(600000, c)!.label).toBe('above'); });
});
