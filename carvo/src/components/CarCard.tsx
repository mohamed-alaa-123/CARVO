import { Link } from 'react-router-dom'; import { supabase } from '../lib/supabase'; import { fmtPrice } from '../i18n'; import { useUI } from '../context/UIContext'; import { TAG } from '../services/valuation';
export const imgUrl = (c: any) => { const i = (c.images ?? []).find((x: any) => x.is_primary) ?? c.images?.[0]; return i ? supabase.storage.from('car-images').getPublicUrl(i.storage_path).data.publicUrl : ''; };
export default function CarCard({ car, fav, onFav, tag }: { car: any; fav: boolean; onFav: (id: string) => void; tag?: 'fair' | 'below' | 'above' | null }) {
  const { locale } = useUI(); const ar = locale === 'ar';
  return <article className="card car">
    <Link to={`/cars/${car.slug}`} className="ph" aria-label={ar ? 'التفاصيل' : 'View details'}>{imgUrl(car) ? <img src={imgUrl(car)} alt="" loading="lazy" /> : <span>🚗</span>}</Link>
    <button className={'heart' + (fav ? ' on' : '')} aria-pressed={fav} aria-label="favorite" onClick={() => onFav(car.id)}>♥</button>
    {tag && <span className={'tag' + (tag === 'above' ? ' w' : '')}>{TAG[tag][ar ? 0 : 1]}</span>}
    <div style={{ fontWeight: 600, margin: '6px 0' }}>{ar ? car.brand.name_ar : car.brand.name} {ar ? car.model.name_ar : car.model.name} {car.year}</div>
    <div className="mu">{ar ? `${Math.round(car.mileage_km / 1000)} ألف كم` : `${Math.round(car.mileage_km / 1000)}k km`} · {car.transmission} · {car.city}</div>
    <div className="price">{fmtPrice(car.price_egp, locale)}</div></article>;
}
