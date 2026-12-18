import React from 'react';
import { Link } from 'react-router-dom';
import { formatCount } from '../lib/format';
import { useAppStore } from '../store/useAppStore';
import type { Category } from '../types';
import { HudCrosshairs } from './HudCrosshairs';

export const CategoryMarquee: React.FC<{ categories: Category[] }> = ({ categories }) => {
  const { language } = useAppStore();
  if (!categories.length) return null;

  // Duplicate list for seamless infinite right-to-left loop
  const items = [...categories, ...categories];

  return (
    <div className="relative w-full overflow-hidden py-2">
      {/* Edge gradient masks */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 lg:w-20 bg-gradient-to-r from-[var(--bg-primary)] to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 lg:w-20 bg-gradient-to-l from-[var(--bg-primary)] to-transparent z-10" />

      <div className="animate-marquee-rtl gap-3 lg:gap-4">
        {items.map((cat, idx) => {
          const title = language === 'ru' ? cat.name_ru : cat.name_uz;
          return (
            <Link
              key={`${cat.id}-${idx}`}
              to={`/products?category=${cat.slug}`}
              className="w-[150px] sm:w-[180px] lg:w-[210px] shrink-0 hud-surface beam-border rounded-[14px] overflow-hidden flex flex-col group transition-transform hover:-translate-y-1"
            >
              <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
              <div className="h-[88px] lg:h-[115px] w-full hud-muted border-0 overflow-hidden relative">
                <img
                  src={cat.image_url}
                  alt={title}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                />
              </div>
              <div className="p-3 flex flex-col gap-1">
                <p className="font-display font-bold text-[12px] lg:text-[14px] text-[var(--text-primary)] truncate group-hover:text-[#FDB913] transition-colors">
                  {title}
                </p>
                <p className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                  {formatCount(cat.product_count, language)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
