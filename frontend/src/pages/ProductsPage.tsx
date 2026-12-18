import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { FilterModal, type FilterValues } from '../components/FilterModal';
import { ProductCard } from '../components/ProductCard';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Category, Product } from '../types';

interface PaginatedProducts {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}

export const ProductsPage: React.FC = () => {
  const { language } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const categorySlug = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const filters: FilterValues = {
    minPrice: searchParams.get('min_price') || '',
    maxPrice: searchParams.get('max_price') || '',
    powerType: searchParams.get('power_type') || '',
    inStock: searchParams.get('in_stock') === 'true',
    ordering: searchParams.get('ordering') || '',
  };

  const handleApply = (values: FilterValues) => {
    const next = new URLSearchParams(searchParams);
    const fields = {
      min_price: values.minPrice,
      max_price: values.maxPrice,
      power_type: values.powerType,
      in_stock: values.inStock ? 'true' : '',
      ordering: values.ordering,
    };
    for (const [key, value] of Object.entries(fields)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete('page');
    setSearchParams(next);
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiFetch<Category[]>('/catalog/categories/'),
  });

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug]
  );

  const apiParams = new URLSearchParams(searchParams);
  apiParams.delete('variant');
  const queryString = apiParams.toString();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['products', queryString],
    queryFn: () => apiFetch<PaginatedProducts>(`/catalog/products/?${queryString}`),
  });

  const products = data?.results ?? [];
  const activeFilters = [filters.minPrice || filters.maxPrice, filters.powerType, filters.inStock, filters.ordering].filter(Boolean).length;

  const handleCategorySwitch = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  const pageLink = (target: number) => {
    const next = new URLSearchParams(searchParams);
    if (target === 1) next.delete('page');
    else next.set('page', String(target));
    return { search: next.toString() };
  };

  const pageTitle = activeCategory
    ? language === 'ru'
      ? activeCategory.name_ru
      : activeCategory.name_uz
    : searchQuery
      ? `"${searchQuery}"`
      : t(language, 'productsTitle');

  return (
    <div className="store-wrap py-6 lg:py-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-[24px] lg:text-[38px] break-words text-[var(--text-primary)]">
            {pageTitle}
          </h1>
          <p className="font-mono-tech text-[12px] text-[var(--text-muted)]">
            {data?.count ?? products.length}{' '}
            {language === 'ru' ? 'товаров' : language === 'en' ? 'items' : 'ta mahsulot'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="hud-surface hover:border-[#FDB913] min-h-[44px] px-4 rounded-[10px] flex items-center gap-2 font-bold text-[12px] uppercase text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="size-4 text-accent" />
          <span>{t(language, 'filters')}{activeFilters > 0 && ' (' + activeFilters + ')'}</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => handleCategorySwitch('')}
          className={`min-h-[44px] px-3.5 rounded-[10px] text-[12px] font-bold whitespace-nowrap border cursor-pointer ${
            !categorySlug
              ? 'bg-[#FDB913] text-[#0F1115] border-[#FDB913]'
              : 'hud-surface text-[var(--text-muted)]'
          }`}
        >
          {language === 'ru' ? 'Все' : language === 'en' ? 'All' : 'Barchasi'}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategorySwitch(cat.slug)}
            className={`min-h-[44px] px-3.5 rounded-[10px] text-[12px] font-bold whitespace-nowrap border cursor-pointer ${
              categorySlug === cat.slug
                ? 'bg-[#FDB913] text-[#0F1115] border-[#FDB913]'
                : 'hud-surface text-[var(--text-muted)]'
            }`}
          >
            {language === 'ru' ? cat.name_ru : cat.name_uz}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="home-products">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[330px] hud-surface rounded-[14px] animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="shop-state" role="status">
          {language === 'ru' ? 'Не удалось загрузить товары.' : language === 'en' ? 'Products could not load.' : 'Mahsulotlar yuklanmadi.'}
          <button className="store-btn" type="button" onClick={() => refetch()}>
            {language === 'ru' ? 'Повторить' : language === 'en' ? 'Try again' : 'Qayta urinish'}
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="hud-surface rounded-[16px] p-8 text-center flex flex-col items-center gap-3 my-4">
          <p className="font-display font-bold text-[18px] text-[var(--text-primary)]">
            {t(language, 'emptySearchTitle')}
          </p>
          <p className="text-[13px] text-[var(--text-muted)] max-w-[320px]">
            {t(language, 'emptySearchDesc')}
          </p>
          <Link
            to="/catalog"
            className="bg-[#FDB913] min-h-[44px] px-5 rounded-[10px] inline-flex items-center font-bold text-[13px] text-[#0F1115] mt-1"
          >
            {t(language, 'goToCatalog')}
          </Link>
        </div>
      ) : (
        <div className="home-products">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {(data?.next || data?.previous) && (
        <nav className="flex items-center justify-center gap-4" aria-label={t(language, 'productsTitle')}>
          {data.previous && <Link className="store-btn" to={pageLink(page - 1)} onClick={() => window.scrollTo(0, 0)}>←</Link>}
          <span>{page}</span>
          {data.next && <Link className="store-btn" to={pageLink(page + 1)} onClick={() => window.scrollTo(0, 0)}>→</Link>}
        </nav>
      )}

      <FilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        values={filters}
        onApply={handleApply}
      />
    </div>
  );
};
