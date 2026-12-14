import { z } from 'zod';
import { supabase } from '../lib/supabase';

export const CarFilters = z.object({
  q: z.string().max(80).optional(), brandId: z.number().optional(), brandIds: z.array(z.number()).optional(), modelId: z.number().optional(),
  minPrice: z.number().min(0).optional(), maxPrice: z.number().optional(),
  minYear: z.number().optional(), maxMileage: z.number().optional(),
  transmission: z.enum(['automatic', 'manual']).optional(), fuel: z.string().optional(),
  bodyType: z.string().optional(), condition: z.string().optional(), city: z.string().optional(),
  color: z.string().optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'mileage_asc', 'year_desc']).default('newest'),
  page: z.number().min(1).default(1),
});
export type CarFilters = z.infer<typeof CarFilters>;
const PAGE = 12;
const SORT = { newest: ['created_at', false], price_asc: ['price_egp', true], price_desc: ['price_egp', false],
  mileage_asc: ['mileage_km', true], year_desc: ['year', false] } as const;

/** Every filter is a real PostgreSQL query; RLS limits public reads to status='active'. */
export async function searchCars(raw: Partial<CarFilters>) {
  const f = CarFilters.parse(raw);
  let q = supabase.from('cars')
    .select('*, brand:brands(name,name_ar), model:models(name,name_ar), images:car_images(storage_path,is_primary,position), seller:profiles(full_name,is_verified,roles)', { count: 'exact' })
    .eq('status', 'active');
  if (f.q) q = q.ilike('description', `%${f.q.replace(/[%,]/g, '')}%`);
  if (f.brandIds?.length) q = q.in('brand_id', f.brandIds);
  if (f.brandId) q = q.eq('brand_id', f.brandId);
  if (f.modelId) q = q.eq('model_id', f.modelId);
  if (f.minPrice) q = q.gte('price_egp', f.minPrice);
  if (f.maxPrice) q = q.lte('price_egp', f.maxPrice);
  if (f.minYear) q = q.gte('year', f.minYear);
  if (f.maxMileage) q = q.lte('mileage_km', f.maxMileage);
  if (f.transmission) q = q.eq('transmission', f.transmission);
  if (f.fuel) q = q.eq('fuel', f.fuel);
  if (f.bodyType) q = q.eq('body_type', f.bodyType);
  if (f.condition) q = q.eq('condition', f.condition);
  if (f.city) q = q.eq('city', f.city);
  if (f.color) q = q.eq('exterior_color', f.color);
  const [col, asc] = SORT[f.sort];
  const from = (f.page - 1) * PAGE;
  const { data, count, error } = await q.order(col, { ascending: asc }).range(from, from + PAGE - 1);
  if (error) throw new Error('searchFailed');
  return { cars: data ?? [], total: count ?? 0, pages: Math.ceil((count ?? 0) / PAGE) };
}
export const toggleFavorite = async (carId: string, on: boolean) => {
  const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('authRequired');
  const r = on ? await supabase.from('favorites').insert({ user_id: user.id, car_id: carId })
               : await supabase.from('favorites').delete().match({ user_id: user.id, car_id: carId });
  if (r.error) throw new Error('favoriteFailed');
};
export const recordView = (carId: string) => supabase.rpc('increment_views', { p_car: carId });
export const setListingStatus = async (id: string, status: 'active' | 'paused' | 'sold') => {
  const { error } = await supabase.from('cars').update({ status }).eq('id', id); // guard_car trigger enforces transitions
  if (error) throw new Error('statusFailed');
};
