import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { t } from '../lib/i18n';
import { formatPrice } from '../lib/format';
import { useAppStore } from '../store/useAppStore';
import type { Language, Product } from '../types';

const copy = {
  uz: { views: ['20V platforma', '115 mm disk', 'To‘liq profil'], scroll: 'Scroll qilib o‘rganing', collection: 'Ustaxona uchun tanlov', previous: 'Oldingi mahsulot', next: 'Keyingi mahsulot' },
  ru: { views: ['Платформа 20V', 'Диск 115 мм', 'Полный профиль'], scroll: 'Листайте для обзора', collection: 'Выбор для мастерской', previous: 'Предыдущий товар', next: 'Следующий товар' },
  en: { views: ['20V platform', '115 mm disc', 'Full profile'], scroll: 'Scroll to explore', collection: 'Workshop picks', previous: 'Previous product', next: 'Next product' },
};

export function IndustrialExperience({ language, children }: { language: Language; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const selectedView = useRef<number | null>(null);
  const text = copy[language];

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const distance = 74 - element.getBoundingClientRect().top;
        const scrollProgress = Math.max(0, Math.min(1, distance / Math.max(element.clientHeight * .58, 1)));
        const progress = selectedView.current ?? (preference.matches ? 0 : scrollProgress);
        element.style.setProperty('--experience-progress', String(progress));
        element.dispatchEvent(new CustomEvent<number>('experience-view', { detail: progress }));
        setChapter(Math.min(2, Math.floor(progress * 3)));
      });
    };
    schedule();
    const onScroll = () => { selectedView.current = null; schedule(); };
    element.addEventListener('experience-select', schedule);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('experience-select', schedule);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);

  function goTo(index: number) {
    const element = root.current;
    if (!element) return;
    selectedView.current = [0, .5, 1][index];
    element.dispatchEvent(new Event('experience-select'));
  }

  return (
    <div ref={root} className="industrial-experience" data-shop-experience data-chapter={chapter}>
      <div className="experience-pin">
        {children}
        <div className="experience-controls">
          <span className="experience-hint"><ArrowDown size={16} /> {text.scroll}</span>
          <div className="experience-chapters">
            {text.views.map((label, index) => (
              <button key={label} type="button" aria-pressed={chapter === index} onClick={() => goTo(index)}>
                <span>0{index + 1}</span>{label}
              </button>
            ))}
          </div>
          <div className="experience-progress" aria-hidden="true"><i /></div>
        </div>
      </div>
    </div>
  );
}

export function MarketExperience({ products, language }: { products: Product[]; language: Language }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { cart, addToCart } = useAppStore();
  if (!products.length) return null;
  const text = copy[language];

  function goTo(next: number) {
    const rail = track.current;
    const slide = rail?.children[next] as HTMLElement | undefined;
    if (!rail || !slide) return;
    const offset = slide.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    rail.scrollTo({ left: offset, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return (
    <section className="market-experience" aria-labelledby="market-experience-title">
      <div className="section-head">
        <h2 id="market-experience-title">{text.collection}</h2>
        <div className="market-arrows">
          <button type="button" aria-label={text.previous} disabled={index === 0} onClick={() => goTo(index - 1)}><ArrowLeft size={20} /></button>
          <button type="button" aria-label={text.next} disabled={index >= products.length - 1} onClick={() => goTo(index + 1)}><ArrowRight size={20} /></button>
        </div>
      </div>
      <div className="market-rail" ref={track} onScroll={(event) => {
        const rail = event.currentTarget;
        const origin = rail.getBoundingClientRect().left;
        let closest = 0;
        let distance = Infinity;
        Array.from(rail.children).forEach((child, current) => {
          const gap = Math.abs(child.getBoundingClientRect().left - origin);
          if (gap < distance) {
            closest = current;
            distance = gap;
          }
        });
        setIndex(closest);
      }}>
        {products.map((product, position) => {
          const title = language === 'ru' ? product.name_ru : product.name_uz;
          const added = cart.some((item) => item.product.id === product.id);
          const active = position === index;
          return (
            <article className="market-slide" key={product.id} data-current={active}>
              <div className="market-slide-image">
                <span aria-hidden="true">{product.voltage || product.brand}</span>
                {product.image_url && <img src={product.image_url} alt="" loading="lazy" />}
              </div>
              <div className="market-slide-copy">
                <p>{product.sku}</p>
                <h3><Link to={'/product/' + product.slug} tabIndex={active ? undefined : -1}>{title}<ArrowUpRight size={19} /></Link></h3>
                <strong>{formatPrice(product.price, language)}</strong>
                {added ? (
                  <Link className="store-btn" tabIndex={active ? undefined : -1} to="/cart"><Check size={16} />{t(language, 'addedToCart')}</Link>
                ) : (
                  <button className="store-btn" tabIndex={active ? undefined : -1} type="button" disabled={!product.in_stock} onClick={() => addToCart(product, 1)}>
                    <ShoppingBag size={16} />{t(language, product.in_stock ? 'addToCart' : 'outOfStock')}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="market-dots">
        {products.map((product, position) => (
          <button type="button" key={product.id} aria-label={product.sku} aria-pressed={position === index} onClick={() => goTo(position)}><span /></button>
        ))}
      </div>
    </section>
  );
}
