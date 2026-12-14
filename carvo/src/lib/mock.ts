// DEMO ONLY: in-memory stand-in for Supabase so the UI can be previewed without a backend.
const car = (c: string, a: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect width="400" height="240" fill="${a}"/><path d="M40 160l30-50q8-14 24-14h150q16 0 26 11l36 38 38 8q14 3 14 18v12H30v-14q0-6 10-9z" fill="${c}"/><circle cx="110" cy="176" r="24" fill="#101114"/><circle cx="290" cy="176" r="24" fill="#101114"/><circle cx="110" cy="176" r="10" fill="#BFC3CA"/><circle cx="290" cy="176" r="10" fill="#BFC3CA"/><path d="M100 100h70v42h-92zM180 100h60l30 42h-90z" fill="#101114" opacity=".35"/></svg>`)}`;
const brands = [[1, 'Toyota', 'تويوتا'], [2, 'Hyundai', 'هيونداي'], [3, 'Kia', 'كيا'], [4, 'Nissan', 'نيسان'], [5, 'Mercedes-Benz', 'مرسيدس'], [6, 'BMW', 'بي إم دبليو']].map(([id, name, name_ar]) => ({ id, name, name_ar }));
const models = [[1, 1, 'Corolla', 'كورولا'], [2, 2, 'Elantra', 'إلنترا'], [3, 3, 'Sportage', 'سبورتاج'], [4, 4, 'Sunny', 'صني'], [5, 5, 'C200', 'سي 200'], [6, 6, '320i', '320i'], [7, 1, 'Yaris', 'يارس'], [8, 2, 'Tucson', 'توسان']].map(([id, brand_id, name, name_ar]) => ({ id, brand_id, name, name_ar }));
const cols = [['#e5e7eb', '#2b3140'], ['#4263EB', '#1C1D22'], ['#BFC3CA', '#34384a'], ['#9b1c1c', '#26262c'], ['#111318', '#4a5063']];
const spec: any[] = [[1, 1, 2019, 85000, 450000, 'Cairo', 'automatic', 'petrol', 'sedan'], [2, 2, 2020, 60000, 480000, 'Giza', 'automatic', 'petrol', 'sedan'], [3, 3, 2021, 45000, 720000, 'Alexandria', 'automatic', 'petrol', 'suv'], [4, 4, 2022, 30000, 560000, 'Cairo', 'manual', 'petrol', 'sedan'], [5, 5, 2018, 70000, 1450000, 'Cairo', 'automatic', 'petrol', 'sedan'], [6, 6, 2019, 52000, 1650000, 'Giza', 'automatic', 'petrol', 'sedan'], [7, 7, 2021, 38000, 520000, 'Mansoura', 'automatic', 'petrol', 'hatchback'], [8, 8, 2020, 66000, 890000, 'Alexandria', 'automatic', 'petrol', 'suv'], [9, 1, 2017, 120000, 360000, 'Giza', 'manual', 'petrol', 'sedan'], [10, 3, 2022, 22000, 780000, 'Cairo', 'automatic', 'petrol', 'suv']];
const db: Record<string, any[]> = { brands, models, profiles: [{ id: 'u1', full_name: 'Demo Admin', roles: ['buyer', 'seller', 'admin'], is_suspended: false, is_verified: true, created_at: '2026-01-10' }, { id: 'u2', full_name: 'Ahmed Mahmoud', roles: ['buyer', 'seller'], is_suspended: false, is_verified: true, created_at: '2026-02-02' }, { id: 'u3', full_name: 'Delta Motors', roles: ['dealer'], is_suspended: false, is_verified: false, created_at: '2026-03-15' }],
  cars: spec.map(([id, m, year, km, price, city, tr, fuel, body], i) => ({ id: 'c' + id, slug: `demo-${id}`, seller_id: i % 3 === 0 ? 'u3' : 'u2', brand_id: models[m - 1].brand_id, model_id: m, year, mileage_km: km, transmission: tr, fuel, engine_cc: 1600, body_type: body, condition: 'good', exterior_color: 'White', interior_color: 'Black', price_egp: price, negotiable: i % 2 === 0, description: 'Well maintained, first owner, full service history. Ready for inspection.', maintenance_history: 'Serviced at the authorized dealer every 10,000 km.', city, contact_name: 'Seller', contact_phone: '01012345678', contact_whatsapp: '201012345678', status: i === 9 ? 'pending' : 'active', is_featured: i < 3, view_count: 40 + i * 37, created_at: new Date(Date.now() - i * 864e5 * 2).toISOString() })),
  car_images: spec.flatMap(([id], i) => [0, 1, 2].map(k => ({ id: `i${id}${k}`, car_id: 'c' + id, storage_path: car(cols[(i + k) % 5][0], cols[(i + k) % 5][1]), position: k, is_primary: k === 0 }))),
  favorites: [{ user_id: 'u1', car_id: 'c1' }, { user_id: 'u1', car_id: 'c3' }, { user_id: 'u1', car_id: 'c5' }],
  inquiries: [{ id: 'q1', car_id: 'c1', name: 'Mona Ali', phone: '01199887766', message: 'Is the price negotiable? Can I see it Friday?', created_at: new Date().toISOString() }],
  notifications: [{ id: 'n1', user_id: 'u1', title: 'Your listing is live', created_at: new Date().toISOString() }], reports: [{ id: 'r1', car_id: 'c4', reason: 'suspicious', status: 'open' }], admin_activity_logs: [], saved_searches: [] };
let me: any = { id: 'u1' }; const subs: any[] = []; const blobs: Record<string, string> = {};
const split = (s: string) => { const o: string[] = []; let d = 0, b = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { o.push(b.trim()); b = ''; } else b += ch; } if (b.trim()) o.push(b.trim()); return o; };
const REL: any = { brand: ['brands', 'brand_id', 'id', 0], model: ['models', 'model_id', 'id', 0], images: ['car_images', 'id', 'car_id', 1], seller: ['profiles', 'seller_id', 'id', 0], car: ['cars', 'car_id', 'id', 0] };
function resolve(row: any, sel: string) { const r = { ...row }; for (const p of split(sel)) { const m = p.match(/^(\w+):(\w+)\((.*)\)$/s); if (!m) continue; const [, al, , inner] = m; const [t, lk, fk, many] = REL[al]; const hit = db[t].filter(x => x[fk] === row[lk]).map(x => resolve(x, inner)); r[al] = many ? hit : hit[0] ?? null; } return r; }
class Q {
  f: ((r: any) => boolean)[] = []; op = 'select'; payload: any; sel = '*'; opts: any = {}; ord: any; rng: any; lim: number | undefined; one = false;
  constructor(public t: string) { if (['favorites', 'notifications', 'saved_searches'].includes(t)) this.f.push(r => r.user_id === me?.id); }
  select(s = '*', o: any = {}) { if (this.op === 'select') { this.sel = s; this.opts = o; } return this; }
  in(k: string, a: any[]) { this.f.push(r => a.includes(r[k])); return this; }
  eq(k: string, v: any) { this.f.push(r => r[k] === v); return this; } neq(k: string, v: any) { this.f.push(r => r[k] !== v); return this; }
  match(o: any) { Object.entries(o).forEach(([k, v]) => this.eq(k, v)); return this; }
  ilike(k: string, v: string) { const n = v.replace(/%/g, '').toLowerCase(); this.f.push(r => String(r[k] ?? '').toLowerCase().includes(n)); return this; }
  gte(k: string, v: any) { this.f.push(r => r[k] >= v); return this; } lte(k: string, v: any) { this.f.push(r => r[k] <= v); return this; }
  order(k: string, o: any = {}) { this.ord = [...(this.ord ?? []), [k, o.ascending !== false]]; return this; } range(a: number, b: number) { this.rng = [a, b]; return this; } limit(n: number) { this.lim = n; return this; }
  single() { this.one = true; return this; } insert(p: any) { this.op = 'insert'; this.payload = p; return this; } update(p: any) { this.op = 'update'; this.payload = p; return this; } delete() { this.op = 'delete'; return this; }
  run() {
    const T = db[this.t] ??= []; if (this.op === 'insert') { const r = { id: 'x' + Math.random().toString(36).slice(2, 9), created_at: new Date().toISOString(), view_count: 0, status: 'pending', is_featured: false, is_read: false, ...this.payload }; if (this.t === 'cars') { r.status = 'pending'; r.is_featured = false; } T.push(r); return { data: this.one ? { id: r.id } : [r], error: null }; }
    const rows = T.filter(r => this.f.every(g => g(r)));
    if (this.op === 'update') { rows.forEach(r => Object.assign(r, this.payload)); return { data: null, error: null }; }
    if (this.op === 'delete') { db[this.t] = T.filter(r => !rows.includes(r)); return { data: null, error: null }; }
    let out = rows; for (const [k, asc] of [...(this.ord ?? [])].reverse()) out = [...out].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (asc ? 1 : -1));
    const count = out.length; if (this.opts.head) return { data: null, count, error: null };
    if (this.rng) out = out.slice(this.rng[0], this.rng[1] + 1); if (this.lim) out = out.slice(0, this.lim);
    out = out.map(r => resolve(r, this.sel)); return this.one ? { data: out[0] ?? null, error: out[0] ? null : { message: 'none' } } : { data: out, count, error: null };
  }
  then(a: any, b: any) { return Promise.resolve(this.run()).then(a, b); }
}
const user = () => (me ? { id: me.id } : null);
const emit = () => subs.forEach(s => s('SIGNED', me ? { user: user() } : null));
export const supabase: any = {
  from: (t: string) => new Q(t), rpc: async (_: string, a: any) => { const c = db.cars.find(x => x.id === a.p_car); if (c) c.view_count++; return { error: null }; },
  storage: { from: () => ({ upload: async (p: string, f: File) => { blobs[p] = URL.createObjectURL(f); return { error: null }; }, getPublicUrl: (p: string) => ({ data: { publicUrl: blobs[p] ?? p } }) }) },
  auth: { getUser: async () => ({ data: { user: user() } }), getSession: async () => ({ data: { session: me ? { user: user() } : null } }),
    onAuthStateChange: (cb: any) => { subs.push(cb); return { data: { subscription: { unsubscribe: () => subs.splice(subs.indexOf(cb), 1) } } }; },
    signInWithPassword: async () => { me = { id: 'u1' }; emit(); return { error: null }; }, signUp: async () => ({ error: null }), signInWithOAuth: async () => { me = { id: 'u1' }; emit(); return { error: null }; }, signInWithOtp: async () => ({ error: null }), verifyOtp: async () => { me = { id: 'u1' }; emit(); return { error: null }; }, signOut: async () => { me = null; emit(); }, resetPasswordForEmail: async () => ({ error: null }), updateUser: async () => ({ error: null }) },
};
