import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export const FavoritesPage: React.FC = () => {
  const { language, favoriteProducts } = useAppStore();

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex flex-col gap-5">
      <h1 className="font-display font-bold text-[24px] lg:text-[32px] uppercase text-[var(--text-primary)]">
        {t(language, 'favoritesTitle')}
      </h1>

      {favoriteProducts.length === 0 ? (
        <div className="hud-surface rounded-[16px] p-8 text-center flex flex-col items-center gap-3 max-w-[460px] mx-auto w-full">
          <div className="size-14 rounded-full hud-muted flex items-center justify-center">
            <Heart className="size-6 text-accent" />
          </div>
          <p className="font-display font-bold text-[17px] text-[var(--text-primary)]">
            {t(language, 'emptyFavorites')}
          </p>
          <Link
            to="/catalog"
            className="bg-[#FDB913] min-h-[44px] px-5 rounded-[10px] inline-flex items-center font-bold text-[13px] text-[#0F1115] mt-1"
          >
            {t(language, 'goToCatalog')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
