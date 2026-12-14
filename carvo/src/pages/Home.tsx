import { useEffect, useState } from 'react'; import { Link, useNavigate } from 'react-router-dom'; import { supabase } from '../lib/supabase'; import { useUI } from '../context/UIContext'; import CarCard from '../components/CarCard'; import { getMarket, priceLabel, compsFor, Comp } from '../services/valuation';
const CHIPS: [string, string, string][] = [['سيدان', 'Sedan', 'body=sedan'], ['SUV', 'SUV', 'body=suv'], ['أوتوماتيك', 'Automatic', 'tr=automatic'], ['اقتصادية', 'Budget', 'max=500000']];
export default function Home() {
  const { locale, T } = useUI(); const ar = locale === 'ar'; const nav = useNavigate(); const [brands, setBrands] = useState<any[]>([]); const [models, setModels] = useState<any[]>([]); const [brand, setBrand] = useState(''); const [cars, setCars] = useState<any[] | null>(null); const [mk, setMk] = useState<Comp[]>([]);
  useEffect(() => { try { if (!sessionStorage.getItem('carvo.seen')) { sessionStorage.setItem('carvo.seen', '1'); nav('/welcome'); } } catch { } }, []);
  useEffect(() => { supabase.from('brands').select('id,name,name_ar').order('name').then((r: any) => setBrands(r.data ?? [])); getMarket().then(setMk);
    supabase.from('cars').select('*, brand:brands(name,name_ar), model:models(name,name_ar), images:car_images(storage_path,is_primary,position)').eq('status', 'active').order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(8).then((r: any) => setCars(r.data ?? [])); }, []);
  useEffect(() => { if (brand) supabase.from('models').select('id,name,name_ar').eq('brand_id', Number(brand)).then((r: any) => setModels(r.data ?? [])); else setModels([]); }, [brand]);
  const go = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const p = new URLSearchParams(); for (const [k, v] of new FormData(e.currentTarget)) if (v) p.set(k, v as string); nav('/explore?' + p); };
  const chips = <div className="chips">{CHIPS.map(([a, e, q]) => <Link key={q} to={'/explore?' + q}>{ar ? a : e}</Link>)}</div>;
  return <section className="wrap">
    <form className="only-m" onSubmit={go}><input name="q" placeholder={T('ابحث عن عربية...', 'Search for a car...')} aria-label="search" style={{ marginBottom: 12 }} /></form>
    <div className="hero-box only-d"><h1>{T('اشتري عربية مستعملة بسعر عادل وبثقة', 'Buy a used car at a fair price, with confidence')}</h1><p className="mu">{T('كل إعلان معاه تقييم سعر من السوق.', 'Every listing comes with a market price check.')}</p>
      <form className="search" onSubmit={go}>
        <label>{T('الماركة', 'Brand')}<select name="brand" value={brand} onChange={e => setBrand(e.target.value)}><option value="">{T('اختار الماركة', 'Choose brand')}</option>{brands.map(b => <option key={b.id} value={b.id}>{ar ? b.name_ar : b.name}</option>)}</select></label>
        <label>{T('الموديل', 'Model')}<select name="model"><option value="">{T('اختار الموديل', 'Choose model')}</option>{models.map(m => <option key={m.id} value={m.id}>{ar ? m.name_ar : m.name}</option>)}</select></label>
        <label>{T('الميزانية', 'Budget')}<select name="max"><option value="">{T('اختار الميزانية', 'Choose budget')}</option>{[300000, 500000, 750000, 1000000, 2000000].map(v => <option key={v} value={v}>{T('حتى ', 'Up to ')}{v.toLocaleString()}</option>)}</select></label>
        <button className="btn" style={{ alignSelf: 'end' }}>{T('ابحث', 'Search')}</button></form>{chips}</div>
    <div className="card cta"><div><b>{T('عندك عربية للبيع؟', 'Selling a car?')}</b><div className="mu">{T('المساعد الذكي يسعّرها وينشرها في دقايق.', 'The assistant prices it and helps you publish in minutes.')}</div></div><Link className="btn sm" to="/sell-ai">{T('ابدأ التقييم المجاني', 'Start free valuation')}</Link></div>
    <div className="only-m">{chips}</div>
    <h2 className="only-d" style={{ marginTop: 0 }}>{T('أحدث العربيات', 'Latest cars')}</h2>
    {!cars ? <div className="grid g4">{[0, 1, 2, 3].map(i => <div key={i} className="skel" style={{ height: 270 }} />)}</div> : cars.length === 0 ? <div className="card empty">{T('مفيش إعلانات لسه.', 'No listings yet.')}</div>
      : <div className="grid g4">{cars.map(c => <CarCard key={c.id} car={c} fav={false} onFav={() => nav('/login')} tag={priceLabel(c.price_egp, compsFor(mk, c.model_id, c.year))?.label} />)}</div>}</section>;
}
