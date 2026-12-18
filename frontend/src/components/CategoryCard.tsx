import React from 'react';
import { Link } from 'react-router-dom';
import { formatCount } from '../lib/format';
import { useAppStore } from '../store/useAppStore';
import type { Category } from '../types';
import { HudCrosshairs } from './HudCrosshairs';

export const CategoryCard: React.FC<{ category: Category }> = ({ category }) => {
  const { language } = useAppStore();
  const title = language === 'ru' ? category.name_ru : category.name_uz;

  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="relative hud-surface hover:border-[#FDB913]/60 rounded-[12px] overflow-hidden flex flex-col transition-colors group"
    >
      <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
      <div className="h-[74px] lg:h-[118px] w-full hud-muted border-0 overflow-hidden relative">
        <img
          src={category.image_url}
          alt={title}
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
        />
      </div>
      <div className="p-2.5 lg:p-3 flex flex-col gap-1 min-h-[58px]">
        <p className="font-display font-bold text-[11px] lg:text-[13px] leading-tight text-[var(--text-primary)] line-clamp-2 group-hover:text-[#FDB913] transition-colors">
          {title}
        </p>
        <p className="font-mono-tech font-medium text-[10px] text-[var(--text-muted)]">
          {formatCount(category.product_count, language)}
        </p>
      </div>
    </Link>
  );
};
