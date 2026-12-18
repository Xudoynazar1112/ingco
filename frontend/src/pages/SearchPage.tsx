import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Product } from '../types';

export const SearchPage: React.FC = () => {
  const { language, recentSearches, addRecentSearch } = useAppStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const { data, isFetching } = useQuery({
    queryKey: ['search', query],
    queryFn: () =>
      apiFetch<{ results: Product[] }>(
        `/catalog/products/?search=${encodeURIComponent(query.trim())}`
      ),
    enabled: query.trim().length >= 2,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addRecentSearch(query.trim());
    navigate(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex flex-col gap-5">
      <form onSubmit={handleSubmit}>
        <div className="hud-surface focus-within:border-[#FDB913] rounded-[12px] min-h-[50px] px-3.5 flex items-center gap-2.5">
          <Search className="size-5 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(language, 'searchPlaceholder')}
            className="flex-1 bg-transparent text-[14px] font-medium text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-[var(--text-muted)] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </form>

      {query.trim().length < 2 ? (
        <div className="flex flex-col gap-3">
          <h2 className="font-mono-tech text-[12px] uppercase text-[var(--text-muted)]">
            {language === 'ru' ? 'Популярные запросы' : language === 'en' ? 'Popular searches' : 'Ommabop qidiruvlar'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setQuery(item)}
                className="hud-surface hover:border-[#FDB913] px-3.5 py-2 rounded-[10px] text-[13px] font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : isFetching ? (
        <p className="font-mono-tech text-[13px] text-[var(--text-muted)]">
          {language === 'ru' ? 'Поиск...' : language === 'en' ? 'Searching...' : 'Qidirilmoqda...'}
        </p>
      ) : (data?.results?.length ?? 0) === 0 ? (
        <div className="hud-surface rounded-[14px] p-6 text-center">
          <p className="font-display font-bold text-[16px] text-[var(--text-primary)]">
            {t(language, 'emptySearchTitle')}
          </p>
          <p className="text-[13px] text-[var(--text-muted)] mt-1">
            {t(language, 'emptySearchDesc')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {data?.results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
