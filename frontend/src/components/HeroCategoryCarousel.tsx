import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCount } from '../lib/format';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Category } from '../types';
import { HudCrosshairs } from './HudCrosshairs';

export const HeroCategoryCarousel: React.FC<{ categories: Category[] }> = ({ categories }) => {
  const { language, setActiveCategory } = useAppStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (categories.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % categories.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [categories.length, paused]);

  if (!categories.length) {
    return <div className="hud-surface rounded-[2px] h-[340px] lg:h-[420px] w-full animate-pulse" />;
  }

  const activeIdx = index % categories.length;
  const prev = () => setIndex((i) => (i - 1 + categories.length) % categories.length);
  const next = () => setIndex((i) => (i + 1) % categories.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full rounded-[2px] overflow-hidden bg-[#14171C] border border-[var(--border-hud)] min-h-[340px] lg:min-h-[420px]"
    >
      <HudCrosshairs className="text-white/25 z-20" />

      {/* Horizontal Push Track */}
      <div
        className="flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${activeIdx * 100}%)` }}
      >
        {categories.map((cat, idx) => {
          const title = language === 'ru' ? cat.name_ru : cat.name_uz;
          return (
            <div
              key={cat.id}
              className="w-full shrink-0 relative min-h-[340px] lg:min-h-[420px] flex flex-col justify-between"
            >
              <div className="absolute inset-0 pointer-events-none">
                <img
                  src={cat.image_url}
                  alt={title}
                  className="absolute right-0 top-0 h-full w-full lg:w-[58%] object-cover opacity-50 lg:opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10] via-[#0B0D10]/90 to-transparent" />
              </div>

              <div className="relative z-10 px-5 pt-5 lg:px-10 lg:pt-8 flex items-center justify-between">
                <div className="inline-flex items-center gap-2 bg-[#FDB913] text-[#0B0D10] px-2.5 py-1 rounded-[2px] font-mono-tech text-[10px] font-bold uppercase">
                  <span>
                    DIV 0{idx + 1} / 0{categories.length} · [{formatCount(cat.product_count, language)}]
                  </span>
                </div>

                <span className="hidden sm:inline-block font-mono-tech text-[10px] text-[#8A8F98] uppercase">
                  FESTOOL / BOSCH PRO GRADE // P20S
                </span>
              </div>

              <div className="relative z-10 px-5 py-6 lg:px-10 lg:py-8 max-w-[660px] flex flex-col items-start gap-3 lg:gap-4 mb-10">
                <h1 className="font-display font-bold text-[34px] sm:text-[48px] lg:text-[60px] leading-[0.96] uppercase text-white">
                  {title}
                </h1>

                <p className="font-mono-tech text-[12px] lg:text-[13px] text-[#8A8F98] max-w-[440px]">
                  {t(language, 'heroSubtitle')}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/products?category=${cat.slug}`}
                    onClick={() => setActiveCategory(cat.slug)}
                    className="bg-[#FDB913] hover:bg-[#ffca3a] transition-colors h-[42px] px-5 rounded-[2px] inline-flex items-center gap-2 font-mono-tech font-bold text-[12px] uppercase tracking-wider text-[#0B0D10]"
                  >
                    <span>{t(language, 'openCatalog')}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <a
                    href="#three-showcase"
                    className="bg-white/5 border border-white/15 hover:border-[#FDB913] h-[42px] px-4 rounded-[2px] inline-flex items-center font-mono-tech text-[11px] font-bold text-white transition-colors"
                  >
                    3D CAD INSPECT ↓
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-5 lg:px-10 lg:pb-6 flex items-center justify-between gap-4 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={cat.name_uz}
              className={`h-1 transition-all cursor-pointer ${
                idx === activeIdx ? 'w-10 bg-[#FDB913]' : 'w-3 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous category"
            className="size-8 rounded-[2px] bg-[#0B0D10]/80 hover:bg-[#FDB913] hover:text-[#0B0D10] border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next category"
            className="size-8 rounded-[2px] bg-[#0B0D10]/80 hover:bg-[#FDB913] hover:text-[#0B0D10] border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
