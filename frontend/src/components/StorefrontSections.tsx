import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Headset, Store, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import type { Category, Language, Product } from '../types';

interface HomeResponse {
  categories: Category[];
  popular: Product[];
  deal_of_day: Product | null;
}

export function useHomeCatalog() {
  return useQuery({
    queryKey: ['home'],
    queryFn: ({ signal }) => apiFetch<HomeResponse>('/catalog/home/', { signal }),
  });
}

export function StorefrontCategories({ language, id }: { language: Language; id: string }) {
  const home = useHomeCatalog();
  const retry = { uz: 'Qayta urinish', ru: 'Повторить', en: 'Try again' }[language];

  return (
    <section className="home-section storefront-categories" aria-labelledby={id}>
      <div className="section-head">
        <h2 id={id}>{t(language, 'toolsCatalog')}</h2>
        <Link to="/catalog">{t(language, 'allLink')}</Link>
      </div>
      {home.isPending ? (
        <div className="home-categories" aria-busy="true" aria-label={t(language, 'toolsCatalog')}>
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="shop-skeleton category-skeleton" />)}
        </div>
      ) : home.isError ? (
        <button type="button" className="store-btn" onClick={() => home.refetch()}>{retry}</button>
      ) : (
        <div className="home-categories">
          {home.data.categories.map((category) => (
            <Link key={category.id} to={'/products?category=' + encodeURIComponent(category.slug)} className="home-category">
              <div className="category-photo">
                {category.image_url && <img src={category.image_url} alt="" loading="lazy" />}
              </div>
              <h3>{language === 'ru' ? category.name_ru : category.name_uz}</h3>
              <ArrowUpRight className="category-arrow" size={16} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function StorefrontServices({ language }: { language: Language }) {
  return (
    <div className="storefront-services">
      <span><Truck size={20} />{t(language, 'deliveryNationwide')}</span>
      <span><Store size={20} />{t(language, 'pickup')}</span>
      <Link to="/support"><Headset size={20} />{t(language, 'buyingHelp')}</Link>
    </div>
  );
}
