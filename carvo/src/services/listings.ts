import { z } from 'zod'; import { supabase } from '../lib/supabase';
export const ListingSchema = z.object({
  brand_id: z.number().int().positive(), model_id: z.number().int().positive(), trim: z.string().max(60).optional(),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1), mileage_km: z.number().int().min(0).max(2_000_000),
  transmission: z.enum(['automatic', 'manual']), fuel: z.enum(['petrol', 'diesel', 'hybrid', 'electric', 'gas']),
  engine_cc: z.number().int().min(400).max(8000).optional(), body_type: z.enum(['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'convertible']),
  condition: z.enum(['excellent', 'good', 'fair', 'needs_work']), exterior_color: z.string().max(30).optional(), interior_color: z.string().max(30).optional(),
  price_egp: z.number().int().positive().max(100_000_000), negotiable: z.boolean(), description: z.string().max(4000).optional(), maintenance_history: z.string().max(2000).optional(),
  contact_name: z.string().min(2).max(80), contact_phone: z.string().regex(/^\+?[0-9]{10,15}$/), contact_whatsapp: z.string().regex(/^\+?[0-9]{10,15}$/).optional().or(z.literal('')), city: z.string().min(2).max(60),
});
export type ListingInput = z.infer<typeof ListingSchema>;
export const MAX_IMG = 5 * 1024 * 1024, OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const validateImage = (f: { type: string; size: number }) => OK_TYPES.includes(f.type) && f.size <= MAX_IMG;
const SEL = '*, brand:brands(name,name_ar), model:models(name,name_ar), images:car_images(storage_path,is_primary,position), seller:profiles(full_name,is_verified,roles,created_at)';

export async function createListing(input: ListingInput, files: File[], slugBase: string) {
  const v = ListingSchema.parse(input); if (files.length < 1 || files.length > 12 || !files.every(validateImage)) throw new Error('badImages');
  const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('authRequired');
  const slug = slugBase.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).slice(2, 7);
  const { data: car, error } = await supabase.from('cars').insert({ ...v, contact_whatsapp: v.contact_whatsapp || null, seller_id: user.id, slug }).select('id').single();
  if (error || !car) throw new Error('createFailed');
  for (const [i, f] of files.entries()) { // first file = primary image
    const path = `${user.id}/${car.id}/${i}-${Date.now()}.${f.type.split('/')[1]}`;
    const up = await supabase.storage.from('car-images').upload(path, f, { contentType: f.type }); if (up.error) throw new Error('uploadFailed');
    await supabase.from('car_images').insert({ car_id: car.id, storage_path: path, position: i, is_primary: i === 0 });
  }
  return car.id as string;
}
export const getCarBySlug = async (slug: string) => { const { data } = await supabase.from('cars').select(SEL).eq('slug', slug).single(); return data; };
export const similarCars = async (c: any) => (await supabase.from('cars').select(SEL).eq('status', 'active').eq('brand_id', c.brand_id).neq('id', c.id).limit(3)).data ?? [];
export const myCars = async () => (await supabase.from('cars').select(SEL).order('created_at', { ascending: false })).data?.filter(c => true) ?? [];
export const deleteCar = (id: string) => supabase.from('cars').delete().eq('id', id);
export const sendInquiry = async (carId: string, v: { name: string; phone: string; message: string }) => {
  const p = z.object({ name: z.string().min(2), phone: z.string().regex(/^\+?[0-9]{10,15}$/), message: z.string().min(5).max(1000) }).parse(v);
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from('inquiries').insert({ ...p, car_id: carId, buyer_id: user?.id ?? null }); if (error) throw new Error('inquiryFailed');
};
export const reportCar = async (carId: string, reason: string) => {
  const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('authRequired');
  const { error } = await supabase.from('reports').insert({ car_id: carId, reporter_id: user.id, reason }); if (error) throw new Error('reportFailed');
};
export const myFavoriteCars = async () => (await supabase.from('favorites').select(`car:cars(${SEL})`)).data?.map((r: any) => r.car).filter(Boolean) ?? [];
export const myInquiries = async () => (await supabase.from('inquiries').select('*, car:cars(slug,year,brand:brands(name),model:models(name))').order('created_at', { ascending: false })).data ?? [];
export const updateProfile = async (id: string, v: { full_name: string; phone?: string; city?: string }) => { const { error } = await supabase.from('profiles').update(v).eq('id', id); if (error) throw new Error('profileFailed'); };
// admin (authorization enforced by RLS + is_admin(); these just call it)
export const adminLog = async (action: string, entity: string, entity_id: string) => { const { data: { user } } = await supabase.auth.getUser(); await supabase.from('admin_activity_logs').insert({ admin_id: user?.id, action, entity, entity_id }); };
export const adminSetStatus = async (id: string, status: string, reason?: string) => { const { error } = await supabase.from('cars').update({ status, rejection_reason: reason ?? null }).eq('id', id); if (error) throw new Error('forbidden'); await adminLog(status, 'car', id); };
export const adminFeature = async (id: string, on: boolean) => { const { error } = await supabase.from('cars').update({ is_featured: on }).eq('id', id); if (error) throw new Error('forbidden'); await adminLog(on ? 'feature' : 'unfeature', 'car', id); };
export const adminSuspend = async (id: string, on: boolean) => { const { error } = await supabase.from('profiles').update({ is_suspended: on }).eq('id', id); if (error) throw new Error('forbidden'); await adminLog(on ? 'suspend' : 'activate', 'user', id); };
export const count = async (table: string, f?: [string, string]) => { let q = supabase.from(table).select('id', { count: 'exact', head: true }); if (f) q = q.eq(f[0], f[1]); return (await q).count ?? 0; };
