import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'; import { useUI } from '../context/UIContext'; import { useAuth } from '../context/AuthContext'; import { logout } from '../services/auth'; import Logo from './Logo';
export default function Layout() {
  const { locale, setLocale, theme, toggleTheme, T } = useUI(); const { profile } = useAuth(); const hideTab = ['/welcome', '/login'].includes(useLocation().pathname);
  return <>
    <header className="nav"><Link to="/" aria-label="CARVO"><Logo /></Link>
      <nav className="only-d" aria-label="main"><NavLink to="/explore">{T('اشتري', 'Buy')}</NavLink><NavLink to="/sell">{T('بيع عربيتك', 'Sell your car')}</NavLink><NavLink to="/sell-ai">{T('قيّم عربيتك', 'Value your car')}</NavLink><NavLink to="/favorites">{T('المفضلة', 'Favorites')}</NavLink>{profile?.roles.includes('admin') && <NavLink to="/admin">Admin</NavLink>}</nav>
      <span className="sp" />
      <button className="pill" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} aria-label="language">{locale === 'ar' ? 'EN' : 'عربي'}</button>
      <button className="pill" onClick={toggleTheme} aria-label="theme">{theme === 'dark' ? T('☼ فاتحة', '☼ Light') : T('☾ داكنة', '☾ Dark')}</button>
      <Link className="pill only-d" to={profile ? '/dashboard' : '/login'}>{T('حسابي', 'My account')}</Link>
      {profile && <button className="pill only-d" onClick={() => logout()}>{T('خروج', 'Logout')}</button>}
      <Link className="btn sm only-d" to="/sell-ai">{T('كلم المساعد الذكي', 'Talk to the assistant')}</Link>
    </header>
    <main><Outlet /></main><footer className="foot only-d">© CARVO · {T('سوق العربيات المستعملة بسعر عادل', 'Used cars at a fair price')}</footer>
    {!hideTab && <nav className="tab" aria-label="tabs"><NavLink to="/" end>{T('الرئيسية', 'Home')}</NavLink><NavLink to="/explore">{T('ابحث', 'Search')}</NavLink><NavLink to="/sell-ai">{T('بيع بالـ AI', 'Sell with AI')}</NavLink><NavLink to="/dashboard">{T('حسابي', 'Account')}</NavLink></nav>}</>;
}
