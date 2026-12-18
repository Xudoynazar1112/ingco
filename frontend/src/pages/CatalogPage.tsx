import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Category } from '../types';

export function CatalogPage() {
  const language = useAppStore((state) => state.language);
  const { data: categories = [], isPending, isError, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiFetch<Category[]>('/catalog/categories/'),
  });

  return (
    <section className="store-wrap catalog-page">
      <div className="section-head">
        <h1>{t(language, 'toolsCatalog')}</h1>
        <Link to="/products">{t(language, 'productsTitle')} <ArrowUpRight size={17} /></Link>
      </div>
      {isPending ? (
        <div className="catalog-categories" aria-busy="true">{Array.from({ length: 8 }, (_, index) => <div className="shop-skeleton category-skeleton" key={index} />)}</div>
      ) : isError ? (
        <div className="shop-state" role="status">
          {language === 'ru' ? 'Не удалось загрузить каталог.' : language === 'en' ? 'The catalog could not load.' : 'Katalog yuklanmadi.'}
          <button type="button" className="store-btn" onClick={() => refetch()}>
            {language === 'ru' ? 'Повторить' : language === 'en' ? 'Try again' : 'Qayta urinish'}
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="shop-state">{t(language, 'emptySearchTitle')}</div>
      ) : (
        <div className="catalog-categories">
          {categories.map((category) => (
            <Link key={category.id} to={'/products?category=' + encodeURIComponent(category.slug)} className="home-category">
              <div className="category-photo">
                {category.image_url && <img src={category.image_url} alt="" loading="lazy" />}
                <ArrowUpRight size={17} />
              </div>
              <h3>{language === 'ru' ? category.name_ru : category.name_uz}</h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
