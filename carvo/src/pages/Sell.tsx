import { useEffect, useState } from 'react'; import { useNavigate, useLocation } from 'react-router-dom'; import { supabase } from '../lib/supabase'; import { createListing, ListingSchema, validateImage } from '../services/listings'; import { useUI } from '../context/UIContext'; import { fmtPrice } from '../i18n';
const STEPS = ['Vehicle', 'Specs', 'Pricing', 'Photos', 'Description', 'Seller', 'Preview'];
const num = ['year', 'mileage_km', 'engine_cc', 'price_egp', 'brand_id', 'model_id'];
export default function Sell() {
  const { locale, toast } = useUI(); const ar = locale === 'ar'; const nav = useNavigate(); const loc: any = useLocation(); const [s, setS] = useState<number>(loc.state?.step ?? 0); const [f, setF] = useState<any>({ negotiable: true, transmission: 'automatic', fuel: 'petrol', body_type: 'sedan', condition: 'good', ...(loc.state?.prefill ?? {}) });
  const [brands, setBrands] = useState<any[]>([]); const [models, setModels] = useState<any[]>([]); const [files, setFiles] = useState<File[]>(loc.state?.files ?? []); const [busy, setBusy] = useState(false); const [errs, setErrs] = useState<string[]>([]);
  useEffect(() => { supabase.from('brands').select('id,name,name_ar').order('name').then(r => setBrands(r.data ?? [])); }, []);
  useEffect(() => { if (f.brand_id) supabase.from('models').select('id,name,name_ar').eq('brand_id', f.brand_id).then(r => setModels(r.data ?? [])); }, [f.brand_id]);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: num.includes(k) ? (v === '' ? undefined : Number(v)) : v }));
  const In = (k: string, label: string, type = 'text') => <label>{label}<input type={type} value={f[k] ?? ''} onChange={e => set(k, e.target.value)} /></label>;
  const Sel = (k: string, label: string, opts: string[]) => <label>{label}<select value={f[k] ?? ''} onChange={e => set(k, e.target.value)}>{opts.map(o => <option key={o}>{o}</option>)}</select></label>;
  const add = (list: FileList | null) => { const ok = [...(list ?? [])].filter(validateImage); if (ok.length < (list?.length ?? 0)) toast(ar ? 'ملفات مرفوضة (JPG/PNG/WebP حتى 5MB)' : 'Some files rejected (JPG/PNG/WebP, max 5MB)', 'err'); setFiles(x => [...x, ...ok].slice(0, 12)); };
  const move = (i: number, d: number) => setFiles(x => { const n = [...x]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const primary = (i: number) => setFiles(x => [x[i], ...x.filter((_, k) => k !== i)]);
  function next() { if (s === 3 && !files.length) return setErrs([ar ? 'ارفع صورة واحدة على الأقل' : 'Upload at least one photo']); setErrs([]); setS(s + 1); }
  async function submit() {
    const p = ListingSchema.safeParse(f); if (!p.success) { setErrs(p.error.issues.map(i => `${i.path[0]}: ${i.message}`)); return; }
    setBusy(true); try { const b = brands.find(x => x.id === f.brand_id)?.name, m = models.find(x => x.id === f.model_id)?.name; await createListing(p.data, files, `${b}-${m}-${f.year}`); toast(ar ? 'اتبعت للمراجعة' : 'Submitted for review'); nav('/dashboard'); }
    catch { toast(ar ? 'فشل النشر' : 'Could not publish', 'err'); } finally { setBusy(false); }
  }
  return <section className="wrap" style={{ maxWidth: 720 }}><h1 style={{ fontSize: 30 }}>{ar ? 'بيع عربيتك' : 'Sell your car'}</h1>
    <div className="chips" aria-label="steps">{STEPS.map((x, i) => <span key={x} className={i === s ? 'on chip' : 'chip'}>{i + 1}. {x}</span>)}</div>
    <div className="card" style={{ marginTop: 14 }}>
      {s === 0 && <><label>{ar ? 'الماركة' : 'Brand'}<select value={f.brand_id ?? ''} onChange={e => { set('brand_id', e.target.value); set('model_id', ''); }}><option value="">—</option>{brands.map(b => <option key={b.id} value={b.id}>{ar ? b.name_ar : b.name}</option>)}</select></label>
        <label>{ar ? 'الموديل' : 'Model'}<select value={f.model_id ?? ''} onChange={e => set('model_id', e.target.value)}><option value="">—</option>{models.map(m => <option key={m.id} value={m.id}>{ar ? m.name_ar : m.name}</option>)}</select></label>{In('year', ar ? 'السنة' : 'Year', 'number')}{In('trim', ar ? 'الفئة' : 'Trim')}</>}
      {s === 1 && <>{In('mileage_km', ar ? 'الكيلومترات' : 'Mileage (km)', 'number')}{Sel('transmission', 'Transmission', ['automatic', 'manual'])}{Sel('fuel', 'Fuel', ['petrol', 'diesel', 'hybrid', 'electric', 'gas'])}{In('engine_cc', 'Engine cc', 'number')}{Sel('body_type', 'Body', ['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'convertible'])}{Sel('condition', 'Condition', ['excellent', 'good', 'fair', 'needs_work'])}{In('exterior_color', 'Exterior color')}{In('interior_color', 'Interior color')}</>}
      {s === 2 && <>{In('price_egp', ar ? 'السعر (ج.م)' : 'Asking price (EGP)', 'number')}<label><input type="checkbox" style={{ width: 'auto' }} checked={f.negotiable} onChange={e => set('negotiable', e.target.checked)} /> {ar ? 'قابل للتفاوض' : 'Negotiable'}</label></>}
      {s === 3 && <><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => add(e.target.files)} aria-label="photos" />
        <div className="grid" style={{ marginTop: 10 }}>{files.map((x, i) => <div key={x.name + i} className="card"><div className="ph" style={{ height: 100 }}><img src={URL.createObjectURL(x)} alt="" /></div>{i === 0 && <span className="tag">★ {ar ? 'رئيسية' : 'Primary'}</span>}
          <div className="chips"><button onClick={() => move(i, -1)} aria-label="up">↑</button><button onClick={() => move(i, 1)} aria-label="down">↓</button>{i > 0 && <button onClick={() => primary(i)}>★</button>}<button onClick={() => setFiles(a => a.filter((_, k) => k !== i))} aria-label="remove">✕</button></div></div>)}</div></>}
      {s === 4 && <><label>{ar ? 'الوصف' : 'Description'}<textarea rows={5} value={f.description ?? ''} onChange={e => set('description', e.target.value)} /></label><label>{ar ? 'سجل الصيانة' : 'Maintenance history'}<textarea rows={3} value={f.maintenance_history ?? ''} onChange={e => set('maintenance_history', e.target.value)} /></label></>}
      {s === 5 && <>{In('contact_name', ar ? 'الاسم' : 'Contact name')}{In('contact_phone', ar ? 'الموبايل' : 'Phone', 'tel')}{In('contact_whatsapp', 'WhatsApp', 'tel')}{In('city', ar ? 'المدينة' : 'City')}</>}
      {s === 6 && <><h3>{brands.find(x => x.id === f.brand_id)?.name} {models.find(x => x.id === f.model_id)?.name} {f.year}</h3><p className="price">{f.price_egp && fmtPrice(f.price_egp, locale)}</p><p className="mu">{f.mileage_km} km · {f.transmission} · {f.fuel} · {f.city} · {files.length} photos</p><p className="mu">{ar ? 'هيتراجع من الإدارة قبل ما يظهر.' : 'Your listing will be reviewed by an admin before it goes live.'}</p></>}
      {errs.length > 0 && <ul role="alert">{errs.map(e => <li key={e}><small>{e}</small></li>)}</ul>}</div>
    <div className="bar" style={{ marginTop: 12 }}><button className="btn g" disabled={s === 0} onClick={() => setS(s - 1)}>{ar ? 'السابق' : 'Back'}</button>
      {s < 6 ? <button className="btn" onClick={next}>{ar ? 'التالي' : 'Next'}</button> : <button className="btn" disabled={busy} onClick={submit}>{busy ? '…' : ar ? 'انشر الإعلان' : 'Submit listing'}</button>}</div></section>;
}
