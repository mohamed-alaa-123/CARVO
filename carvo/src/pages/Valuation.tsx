import { useEffect, useState } from 'react'; import { Navigate, useLocation, useNavigate } from 'react-router-dom'; import { getMarket, compsFor, valuate } from '../services/valuation'; import { fmtPrice } from '../i18n'; import { useUI } from '../context/UIContext';
export default function Valuation() {
  const { state: s } = useLocation() as any; const { locale } = useUI(); const ar = locale === 'ar'; const nav = useNavigate(); const [v, setV] = useState<any>(undefined);
  useEffect(() => { if (s) getMarket().then(m => setV(valuate(compsFor(m, s.model.id, s.year), s.km, s.paint))); }, []);
  if (!s) return <Navigate to="/sell-ai" replace />; if (v === undefined) return <div className="wrap"><div className="skel" style={{ height: 260 }} /></div>;
  const go = (step: number) => nav('/sell', { state: { step, prefill: { brand_id: s.brand.id, model_id: s.model.id, year: s.year, mileage_km: s.km, transmission: s.tr, ...(v ? { price_egp: v.mid } : {}) } } });
  const T = (a: string, b: string) => (ar ? a : b);
  return <section className="wrap"><div className="center" style={{ maxWidth: 520 }}>
    <span className="tag">{v ? T('تم التقييم', 'Valued') : T('بيانات غير كافية', 'Not enough data')}</span><h2>{T('السعر المقترح لعربيتك', 'Suggested price for your car')}</h2>
    {v ? <><div className="card" style={{ borderColor: 'var(--accent)' }}><div className="price" style={{ fontSize: 26 }}>{fmtPrice(v.low, locale)} – {fmtPrice(v.high, locale)}</div><div className="meter"><i /></div><div className="mu">{ar ? s.brand.name_ar : s.brand.name} {ar ? s.model.name_ar : s.model.name} {s.year} · {s.km.toLocaleString()} km</div></div>
      <div className="card" style={{ margin: '14px 0', textAlign: 'start' }}><b>{T('إزاي اتحسب؟', 'How is it calculated?')}</b>
        <div className="row"><span>{T('الكيلومترات', 'Mileage')}</span><span className="mu">{v.kmVsAvg === 'below' ? T('أقل من المتوسط', 'Below average') : T('أعلى من المتوسط', 'Above average')}</span></div>
        <div className="row"><span>{T('الحالة', 'Paint')}</span><span className="mu">{{ original: T('دهان أصلي', 'Original paint'), repaint: T('فيها رشة', 'Repainted'), accident: T('حادثة سابقة', 'Past accident') }[s.paint as string]}</span></div>
        <div className="row"><span>{T('الطلب في السوق', 'Market demand')}</span><span className="mu">{{ high: T('مرتفع', 'High'), mid: T('متوسط', 'Medium'), low: T('منخفض', 'Low') }[v.demand as string]}</span></div>
        <div className="row"><span>{T('إعلانات مشابهة', 'Comparable listings')}</span><span className="mu">{v.n}</span></div></div></>
      : <div className="card"><p className="mu">{T('مفيش إعلانات مشابهة كفاية نقارن بيها. تقدر تحدد السعر بنفسك.', 'Not enough similar listings to compare. You can set the price yourself.')}</p></div>}
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr' }}><button className="btn" onClick={() => go(3)}>{T('انشر الإعلان', 'Publish listing')}</button><button className="btn g" onClick={() => go(2)}>{T('عدّل السعر', 'Edit price')}</button></div></div></section>;
}
