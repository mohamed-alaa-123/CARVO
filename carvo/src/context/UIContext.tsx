import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { Locale, applyLocale, t as tr, dict } from '../i18n';
type Toast = { id: number; msg: string; kind: 'ok' | 'err' };
const safe = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const Ctx = createContext<any>(null);
export const useUI = () => useContext(Ctx) as { locale: Locale; setLocale: (l: Locale) => void; theme: string; toggleTheme: () => void; t: (k: keyof typeof dict.en) => string; toast: (m: string, k?: 'ok' | 'err') => void; T: (a: string, b: string) => string };
export function UIProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>((safe('carvo.locale') as Locale) || 'ar');
  const [theme, setTheme] = useState(safe('carvo.theme') || 'dark');
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => applyLocale(locale), [locale]);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('carvo.theme', theme); } catch {} }, [theme]);
  const toast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now(); setToasts(x => [...x, { id, msg, kind }]); setTimeout(() => setToasts(x => x.filter(i => i.id !== id)), 3000);
  }, []);
  return <Ctx.Provider value={{ locale, setLocale, theme, toggleTheme: () => setTheme(x => x === 'dark' ? 'light' : 'dark'), t: (k: any) => tr(locale, k), toast, T: (a: string, b: string) => (locale === 'ar' ? a : b) }}>
    {children}<div className="toasts" role="status" aria-live="polite">{toasts.map(x => <div key={x.id} className={'toast ' + x.kind}>{x.msg}</div>)}</div></Ctx.Provider>;
}
