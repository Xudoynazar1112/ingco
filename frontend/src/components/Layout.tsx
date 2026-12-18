import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUpRight, Grid2X2, Heart, House, Moon, Phone, Search, ShoppingBag, Sun, User } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useHomeCatalog } from './StorefrontSections';
import { t } from '../lib/i18n';
import { getTelegramWebApp } from '../lib/telegram';
import { useAppStore } from '../store/useAppStore';
import type { Language } from '../types';

export function Layout({ children }: { children: ReactNode }) {
  const { language, setLanguage, theme, toggleTheme, cart, user } = useAppStore();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const home = useHomeCatalog();
  const dark = theme === 'dark';
  const themeLabel = dark
    ? { uz: 'Kunduzgi rejim', ru: 'Светлая тема', en: 'Day mode' }[language]
    : { uz: 'Tungi rejim', ru: 'Тёмная тема', en: 'Night mode' }[language];
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const nav = [
    { to: '/', icon: House, label: t(language, 'navHome') },
    { to: '/catalog', icon: Grid2X2, label: t(language, 'navCatalog') },
    { to: '/favorites', icon: Heart, label: t(language, 'navFavorites') },
    { to: '/cart', icon: ShoppingBag, label: t(language, 'navCart') },
    { to: user ? '/profile' : '/login', icon: User, label: t(language, 'navProfile') },
  ];
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'swiss');
    root.classList.add(dark ? 'dark' : 'light');
    root.dataset.theme = dark ? 'dark' : 'light';
    const color = getComputedStyle(root).getPropertyValue('--bg-primary').trim();
    root.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    const telegram = getTelegramWebApp();
    telegram?.setHeaderColor?.(color);
    telegram?.setBackgroundColor?.(color);
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    setKeyword(new URLSearchParams(search).get('search') ?? '');
  }, [pathname, search]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = keyword.trim();
    if (value) {
      useAppStore.getState().addRecentSearch(value);
      navigate('/products?' + new URLSearchParams({ search: value }));
    } else {
      navigate('/search');
    }
  }

  return (
    <div className="store-shell">
      <div className="preview-bar">
        <div className="store-wrap preview-inner">
          <Link to="/support">{t(language, 'supportTitle')}</Link>
          <Link className="orders-link" to="/orders">{t(language, 'myOrders')}</Link>
          <a className="preview-phone" href="tel:+998931283030"><Phone size={14} /> +998 93 128 30 30</a>
          <button type="button" className="theme-switch" title={themeLabel} aria-label={themeLabel} onClick={toggleTheme}>
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <select aria-label={{ uz: 'Til', ru: 'Язык', en: 'Language' }[language]} value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
            <option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option>
          </select>
        </div>
      </div>
      <header className="store-header">
        <div className="store-wrap header-inner">
          <Link to="/" className="store-logo" aria-label="INGCO">
            <img src="/assets/ingco-wordmark.png" width="114" height="36" alt="INGCO" />
          </Link>
          <NavLink to="/catalog" className="store-btn header-catalog"><Grid2X2 size={18} />{t(language, 'navCatalog')}</NavLink>
          <form className="store-search" role="search" onSubmit={submitSearch}>
            <input type="search" aria-label={t(language, 'searchPlaceholder')} value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder={t(language, 'searchPlaceholder')} />
            <button aria-label={t(language, 'searchBtn')}><Search size={21} /></button>
          </form>
          <nav className="header-actions" aria-label={t(language, 'navProfile')}>
            {nav.slice(2).map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} aria-label={label} title={label} className="nav-icon">
                <span className="header-action-icon">
                  <Icon size={21} aria-hidden="true" />
                  {to === '/cart' && count > 0 && <span className="basket-count">{count}</span>}
                </span>
                <span className="header-action-label">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <nav className="store-wrap tool-links" aria-label={t(language, 'toolsCatalog')}>
        <Link to="/products?is_popular=true">{t(language, 'popularTools')}</Link>
        <Link to="/products?is_new=true">{t(language, 'newArrivals')}</Link>
        <Link to="/products?power_type=battery">{{ uz: 'Akkumulyatorli asboblar', ru: 'Аккумуляторные инструменты', en: 'Cordless tools' }[language]}</Link>
        {home.data?.categories.map(category => (
          <Link key={category.id} to={'/products?category=' + encodeURIComponent(category.slug)}>
            {language === 'ru' ? category.name_ru : category.name_uz}
          </Link>
        ))}
      </nav>
      <main id="main-content">{children}</main>

      <footer className="store-footer">
        <div className="store-wrap footer-inner">
          <Link to="/" className="store-logo" aria-label="INGCO"><img src="/assets/ingco-wordmark.png" width="114" height="36" alt="INGCO" /></Link>
          <Link to="/catalog">{t(language, 'toolsCatalog')} <ArrowUpRight size={16} /></Link>
          <Link to="/support">{t(language, 'supportTitle')} <ArrowUpRight size={16} /></Link>
          <a href="tel:+998931283030">+998 93 128 30 30</a>
        </div>
      </footer>

      <nav className="store-bottom" aria-label={t(language, 'navHome')}>
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink to={to} key={to} end={to === '/'} className={to === '/catalog' && /^\/(products|product|search)(\/|$)/.test(pathname) ? 'current-section' : undefined}>
            <span className="bottom-icon"><Icon size={21} />{to === '/cart' && count > 0 && <span className="basket-count">{count}</span>}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
