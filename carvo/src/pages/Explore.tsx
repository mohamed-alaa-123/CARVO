import { useEffect, useState, useCallback } from 'react'; import { useSearchParams } from 'react-router-dom';
import { searchCars, toggleFavorite } from '../services/cars'; import { supabase } from '../lib/supabase'; import CarCard from '../components/CarCard'; import { getMarket, priceLabel, compsFor, Comp } from '../services/valuation'; import { useUI } from '../context/UIContext';
const num = (v: string | null) => (v ? Number(v) : undefined); const csv = (v: string | null) => (v ? v.split(',').filter(Boolean) : []);
export default function Explore() {
  const { locale, toast, T } = useUI(); const ar = locale === 'ar'; const [sp, setSp] = useSearchParams();
  const [data, setData] = useState<any>(null); const [err, setErr] = useState(false); const [brands, setBrands] = useState<any[]>([]); const [favs, setFavs] = useState<Set<string>>(new Set()); const [mk, setMk] = useState<Comp[]>([]); const [tagF, setTagF] = useState<string[]>([]);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n); };
  const run = useCallback(() => { setData(null); setErr(false);
    searchCars({ q: sp.get('q') ?? undefined, brandIds: csv(sp.get('brand')).map(Number), modelId: num(sp.get('model')), minPrice: num(sp.get('min')), maxPrice: num(sp.get('max')), minYear: num(sp.get('year')), maxMileage: num(sp.get('km')),
      bodyType: sp.get('body') || undefined, transmission: (sp.get('tr') as any) || undefined, fuel: sp.get('fuel') || undefined, city: sp.get('city') || undefined, sort: (sp.get('sort') as any) || 'newest', page: num(sp.get('page')) ?? 1 })
      .then(setData).catch(() => setErr(true)); }, [sp]);
  useEffect(run, [run]);
  useEffect(() => { getMarket().then(setMk); supabase.from('brands').select('id,name,name_ar').order('name').then((r: any) => setBrands(r.data ?? []));
    supabase.from('favorites').select('car_id').then((r: any) => setFavs(new Set((r.data ?? []).map((x: any) => x.car_id)))); }, []);
  const fav = async (id: string) => { const on = !favs.has(id);
    try { await toggleFavorite(id, on); setFavs(s => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; }); } catch (e: any) { toast(e.message === 'authRequired' ? T('سجّل دخول الأول', 'Please log in first') : T('حصلت مشكلة', 'Something went wrong'), 'err'); } };
  const bsel = csv(sp.get('brand')); const toggleBrand = (id: string) => set('brand', (bsel.includes(id) ? bsel.filter(x => x !== id) : [...bsel, id]).join(','));
  const page = num(sp.get('page')) ?? 1; const label = (c: any) => priceLabel(c.price_egp, compsFor(mk, c.model_id, c.year))?.label;
  const shown = data ? data.cars.filter((c: any) => !tagF.length || tagF.includes(label(c) as string)) : [];
  const flip = (t: string) => setTagF(x => (x.includes(t) ? x.filter(k => k !== t) : [...x, t]));
  return <section className="wrap">
    <div className="only-m"><input placeholder={T('ابحث عن عربية...', 'Search for a car...')} defaultValue={sp.get('q') ?? ''} onKeyDown={e => e.key === 'Enter' && set('q', e.currentTarget.value)} aria-label="search" />
      <div className="chips" style={{ marginTop: 12 }}><button className={![...sp.keys()].length ? 'on' : ''} onClick={() => setSp(new URLSearchParams())}>{T('الكل', 'All')}</button>
        <select className="chipsel" aria-label="brand" value={bsel[0] ?? ''} onChange={e => set('brand', e.target.value)}><option value="">{T('الماركة', 'Brand')}</option>{brands.map(b => <option key={b.id} value={b.id}>{ar ? b.name_ar : b.name}</option>)}</select>
        <select className="chipsel" aria-label="price" value={sp.get('max') ?? ''} onChange={e => set('max', e.target.value)}><option value="">{T('السعر', 'Price')}</option>{[300000, 500000, 750000, 1000000].map(v => <option key={v} value={v}>{T('حتى ', 'Up to ')}{v.toLocaleString()}</option>)}</select>
        <select className="chipsel" aria-label="transmission" value={sp.get('tr') ?? ''} onChange={e => set('tr', e.target.value)}><option value="">{T('ناقل الحركة', 'Transmission')}</option><option value="automatic">{T('أوتوماتيك', 'Automatic')}</option><option value="manual">{T('يدوي', 'Manual')}</option></select></div></div>
    <div className="shop">
      <aside className="card only-d side" aria-label="filters"><h3>{T('فلترة', 'Filters')}</h3>
        <b className="mu">{T('الماركة', 'Brand')}</b>{brands.map(b => <label key={b.id} className="check"><input type="checkbox" checked={bsel.includes(String(b.id))} onChange={() => toggleBrand(String(b.id))} />{ar ? b.name_ar : b.name}</label>)}
        <b className="mu">{T('ناقل الحركة', 'Transmission')}</b>{[['automatic', 'أوتوماتيك', 'Automatic'], ['manual', 'يدوي', 'Manual']].map(([v, a, e]) => <label key={v} className="check"><input type="checkbox" checked={sp.get('tr') === v} onChange={() => set('tr', sp.get('tr') === v ? '' : v)} />{T(a, e)}</label>)}
        <b className="mu">{T('تقييم السعر', 'Price rating')}</b>{[['fair', 'سعر عادل', 'Fair price'], ['below', 'أقل من السوق', 'Below market']].map(([v, a, e]) => <label key={v} className="check"><input type="checkbox" checked={tagF.includes(v)} onChange={() => flip(v)} />{T(a, e)}</label>)}
        <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const n = new URLSearchParams(sp); for (const k of ['min', 'max']) { const v = String(f.get(k) ?? ''); v ? n.set(k, v) : n.delete(k); } n.delete('page'); setSp(n); }}>
          <b className="mu">{T('السعر', 'Price')}</b><div style={{ display: 'flex', gap: 8, marginTop: 6 }}><input name="min" type="number" min="0" placeholder={T('من', 'From')} defaultValue={sp.get('min') ?? ''} /><input name="max" type="number" min="0" placeholder={T('إلى', 'To')} defaultValue={sp.get('max') ?? ''} /></div>
          <button className="btn" style={{ width: '100%', marginTop: 10 }}>{T('تطبيق', 'Apply')}</button></form>
        <details style={{ marginTop: 12 }}><summary className="mu">{T('فلاتر إضافية', 'More filters')}</summary>
          <label>{T('من سنة', 'Year from')}<input type="number" defaultValue={sp.get('year') ?? ''} onBlur={e => set('year', e.target.value)} /></label><label>{T('أقصى كيلومترات', 'Max mileage')}<input type="number" defaultValue={sp.get('km') ?? ''} onBlur={e => set('km', e.target.value)} /></label>
          <label>{T('الوقود', 'Fuel')}<select value={sp.get('fuel') ?? ''} onChange={e => set('fuel', e.target.value)}><option value="">—</option>{['petrol', 'diesel', 'hybrid', 'electric', 'gas'].map(f => <option key={f}>{f}</option>)}</select></label>
          <label>{T('الهيكل', 'Body')}<select value={sp.get('body') ?? ''} onChange={e => set('body', e.target.value)}><option value="">—</option>{['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'convertible'].map(f => <option key={f}>{f}</option>)}</select></label>
          <label>{T('المدينة', 'City')}<input defaultValue={sp.get('city') ?? ''} onBlur={e => set('city', e.target.value)} /></label></details>
        <button className="btn g" style={{ width: '100%', marginTop: 10 }} onClick={() => { setSp(new URLSearchParams()); setTagF([]); }}>{T('مسح الفلاتر', 'Reset')}</button></aside>
      <div><div className="bar"><span className="mu">{data ? shown.length : '…'} {T('نتيجة', 'results')}</span>
        <select aria-label="sort" value={sp.get('sort') ?? 'newest'} onChange={e => set('sort', e.target.value)}><option value="newest">{T('الأحدث', 'Newest')}</option><option value="price_asc">{T('الأقل سعرًا', 'Lowest price')}</option><option value="price_desc">{T('الأعلى سعرًا', 'Highest price')}</option><option value="mileage_asc">{T('الأقل كيلومترات', 'Lowest mileage')}</option><option value="year_desc">{T('الأحدث موديل', 'Newest year')}</option></select></div>
        {err ? <div className="card empty">{T('تعذّر تحميل العربيات.', 'Could not load cars.')} <button className="btn sm" onClick={run}>{T('حاول تاني', 'Retry')}</button></div>
          : !data ? <div className="grid">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="skel" style={{ height: 270 }} />)}</div>
          : shown.length === 0 ? <div className="card empty">{T('مفيش نتائج. جرّب تغيّر الفلاتر.', 'No results. Try changing your filters.')}</div>
          : <div className="grid">{shown.map((c: any) => <CarCard key={c.id} car={c} fav={favs.has(c.id)} onFav={fav} tag={label(c)} />)}</div>}
        {data && data.pages > 1 && <div className="bar" style={{ marginTop: 14 }}><button className="btn g sm" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>‹</button><span>{page} / {data.pages}</span><button className="btn g sm" disabled={page >= data.pages} onClick={() => set('page', String(page + 1))}>›</button></div>}</div></div></section>;
}
