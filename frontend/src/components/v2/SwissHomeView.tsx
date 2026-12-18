import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  Cpu,
  Disc,
  Heart,
  Layers,
  Minus,
  Plus,
  Ruler,
  Search,
  Trees,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../lib/format';
import { t } from '../../lib/i18n';
import { useAppStore } from '../../store/useAppStore';
import type { Category, Product } from '../../types';
import { HudCrosshairs } from '../HudCrosshairs';
import { HeroSceneCanvas, type ScrollSceneState } from '../three/HeroSceneCanvas';
import { Product3DModal, resolveProductModelUrl } from '../three/Product3DModal';

function getCategoryIcon(slug: string) {
  if (slug.includes('elektr')) return Zap;
  if (slug.includes('qol')) return Wrench;
  if (slug.includes('sarf')) return Disc;
  if (slug.includes('olchov')) return Ruler;
  if (slug.includes('bog')) return Trees;
  if (slug.includes('quvvat')) return Cpu;
  if (slug.includes('pnevma')) return Wind;
  return Layers;
}

const BlueprintProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { language, cart, addToCart, updateCartQty, favoriteIds, toggleFavorite } = useAppStore();
  const [open3D, setOpen3D] = useState(false);

  const cartItem = cart.find((i) => i.product.id === product.id);
  const qty = cartItem?.quantity ?? 0;
  const isFav = favoriteIds.includes(product.id);
  const title = language === 'ru' ? product.name_ru : product.name_uz;

  return (
    <>
      <div className="bg-white border-r border-b border-[#D4D7DD] rounded-none flex flex-col justify-between group">
        <div>
          {/* Top image cell */}
          <div className="relative bg-[#F2F3F5] border-b border-[#D4D7DD] p-4 h-[180px] flex items-center justify-center">
            <Link to={`/product/${product.slug}`} className="w-full h-full flex items-center justify-center">
              <img
                src={product.image_url}
                alt={title}
                className="max-h-[140px] w-full object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </Link>

            <button
              type="button"
              onClick={() => toggleFavorite(product)}
              aria-label="Favorite"
              className="absolute top-2.5 right-2.5 size-8 bg-white border border-[#D4D7DD] rounded-none flex items-center justify-center cursor-pointer hover:border-[#111317]"
            >
              <Heart
                className={`size-3.5 ${isFav ? 'fill-[#FDB913] text-[#111317]' : 'text-[#5C626E]'}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setOpen3D(true)}
              className="absolute bottom-2.5 left-2.5 bg-white border border-[#D4D7DD] hover:border-[#111317] px-2 py-1 rounded-none inline-flex items-center gap-1 font-ibm-mono text-[10px] font-semibold text-[#111317] cursor-pointer"
            >
              <Box className="size-3" />
              <span>3D</span>
            </button>
          </div>

          {/* Title & SKU */}
          <div className="p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between font-ibm-mono text-[10px] text-[#5C626E]">
              <span>MODEL // {product.sku}</span>
              <span className="px-1.5 py-0.5 bg-[#F2F3F5] border border-[#D4D7DD] text-[#111317] font-semibold">
                {product.power_type === 'battery' ? 'BARE / P20S' : '220V / KIT'}
              </span>
            </div>

            <Link
              to={`/product/${product.slug}`}
              className="font-display font-bold text-[14px] leading-[18px] text-[#111317] min-h-[36px] line-clamp-2 hover:underline"
            >
              {title}
            </Link>

            {/* Structured IBM Plex Mono Spec Rows */}
            <div className="border-t border-[#D4D7DD] pt-2 mt-1 flex flex-col gap-1 font-ibm-mono text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[#5C626E]">VOLTAGE</span>
                <span className="font-semibold text-[#111317]">{product.voltage || 'MANUAL'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5C626E]">STOCK</span>
                <span className="font-semibold text-[#111317]">
                  {product.in_stock ? `${product.stock_qty} PCS` : 'OUT'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Price + Instant + ADD Counter */}
        <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-[#D4D7DD] bg-[#FAFBFD]">
          <span className="font-ibm-mono font-bold text-[15px] text-[#111317]">
            {formatPrice(product.price, language)}
          </span>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="bg-[#FDB913] hover:bg-[#ffca3a] text-[#111317] px-3.5 h-[36px] rounded-none font-ibm-mono font-bold text-[11px] uppercase cursor-pointer"
            >
              + ADD
            </button>
          ) : (
            <div className="flex items-center border border-[#111317] bg-white h-[36px]">
              <button
                type="button"
                onClick={() => updateCartQty(product.id, qty - 1)}
                className="px-2.5 h-full hover:bg-[#F2F3F5] cursor-pointer text-[#111317]"
              >
                <Minus className="size-3" />
              </button>
              <span className="w-7 text-center font-ibm-mono font-bold text-[12px] text-[#111317]">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(product.id, qty + 1)}
                className="px-2.5 h-full hover:bg-[#F2F3F5] cursor-pointer text-[#111317]"
              >
                <Plus className="size-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {open3D && (
        <Product3DModal
          open={open3D}
          onClose={() => setOpen3D(false)}
          title={title}
          sku={product.sku}
          modelUrl={resolveProductModelUrl(product.slug, product.name_uz)}
        />
      )}
    </>
  );
};

interface SwissHomeViewProps {
  categories: Category[];
  products: Product[];
  isLoading: boolean;
}

export const SwissHomeView: React.FC<SwissHomeViewProps> = ({
  categories,
  products,
  isLoading,
}) => {
  const { language, activeCategory, setActiveCategory } = useAppStore();
  const navigate = useNavigate();
  const [modelQuery, setModelQuery] = useState('');
  const scrollState = useRef<ScrollSceneState>({ explode: 0, p20s: 0, sectionFade: 1 });

  const activeModelType: 'drill' | 'grinder' =
    activeCategory === 'grinders' || activeCategory === 'sarf-materiallari' ? 'grinder' : 'drill';

  const handleModelSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (modelQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(modelQuery.trim())}`);
    }
  };

  return (
    <div className="bg-[#F2F3F5] text-[#111317]">
      {/* 1. TOP-FIRST VISUAL CATEGORY GRID (Right below Header) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 pt-5">
        <div className="bg-white border border-[#D4D7DD] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`p-3 border-r border-b lg:border-b-0 border-[#D4D7DD] text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
              activeCategory === 'all' ? 'bg-[#FDB913] text-[#111317]' : 'hover:bg-[#F2F3F5]'
            }`}
          >
            <div className="flex items-center justify-between">
              <Layers className="size-4" />
              <span className="font-ibm-mono text-[10px] font-semibold">[ALL]</span>
            </div>
            <span className="font-display font-bold text-[12px] uppercase">
              {language === 'ru' ? 'Все товары' : language === 'en' ? 'All Tools' : 'Barchasi'}
            </span>
          </button>

          {categories.slice(0, 7).map((cat) => {
            const Icon = getCategoryIcon(cat.slug);
            const active = activeCategory === cat.slug;
            const label = language === 'ru' ? cat.name_ru : cat.name_uz;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`p-3 border-r border-b lg:border-b-0 border-[#D4D7DD] text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                  active ? 'bg-[#FDB913] text-[#111317]' : 'hover:bg-[#F2F3F5]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="size-4" />
                  <span className="font-ibm-mono text-[10px] font-semibold">
                    [{cat.product_count}]
                  </span>
                </div>
                <span className="font-display font-bold text-[12px] leading-tight line-clamp-1">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. ASYMMETRIC SPLIT-SCREEN HERO (55% SPECS / 45% 3D CAD VIEWPORT) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 py-5">
        <div className="bg-white border border-[#D4D7DD] grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column (55% = ~7 cols) */}
          <div className="lg:col-span-7 p-6 lg:p-10 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-[#D4D7DD]">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between font-ibm-mono text-[11px] text-[#5C626E]">
                <span>INGCO // SWISS INDUSTRIAL SPEC</span>
                <span className="px-2 py-0.5 bg-[#F2F3F5] border border-[#D4D7DD] text-[#111317] font-semibold">
                  P20S · 20V
                </span>
              </div>

              <h1 className="font-display font-bold text-[34px] sm:text-[46px] lg:text-[56px] leading-[0.95] uppercase text-[#111317]">
                {t(language, 'heroTitle1')} {t(language, 'heroTitle2')}
              </h1>

              <p className="font-ibm-mono text-[12px] lg:text-[13px] text-[#5C626E] max-w-[480px]">
                {t(language, 'heroSubtitle')}
              </p>
            </div>

            {/* Quick Model Code Search Bar */}
            <form onSubmit={handleModelSearch} className="flex border border-[#D4D7DD] bg-[#F2F3F5]">
              <div className="flex items-center px-3 text-[#5C626E]">
                <Search className="size-4" />
              </div>
              <input
                type="text"
                value={modelQuery}
                onChange={(e) => setModelQuery(e.target.value)}
                placeholder="MODEL // CDLI20051, CAGLI211542..."
                className="flex-1 bg-transparent py-3 pr-3 font-ibm-mono text-[12px] text-[#111317] placeholder-[#5C626E] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#111317] hover:bg-[#2a2e36] text-white px-5 font-ibm-mono text-[11px] font-bold uppercase cursor-pointer"
              >
                {t(language, 'searchBtn')}
              </button>
            </form>

            {/* P20S System Highlights + Primary CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#D4D7DD]">
              <div className="flex items-center gap-6 font-ibm-mono text-[11px]">
                <div>
                  <p className="text-[#5C626E]">ECOSYSTEM</p>
                  <p className="font-bold text-[#111317]">300+ TOOLS</p>
                </div>
                <div>
                  <p className="text-[#5C626E]">WARRANTY</p>
                  <p className="font-bold text-[#111317]">12 MONTHS</p>
                </div>
              </div>

              <Link
                to="/catalog"
                className="bg-[#FDB913] hover:bg-[#ffca3a] text-[#111317] h-[44px] px-6 rounded-none inline-flex items-center justify-center gap-2 font-ibm-mono font-bold text-[12px] uppercase"
              >
                <span>{t(language, 'openCatalog')}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* Right Column (45% = ~5 cols): Bordered CAD 3D Viewport under Daylight Studio Lighting */}
          <div className="lg:col-span-5 bg-[#E8EAEE] relative min-h-[320px] lg:min-h-[400px] overflow-hidden hud-grid-bg">
            <HudCrosshairs className="text-[#111317]/35 z-20" />
            <div className="absolute top-3 left-3 z-20 font-ibm-mono text-[10px] font-semibold text-[#111317] bg-white/85 border border-[#D4D7DD] px-2 py-0.5">
              CAD VIEWPORT // {activeModelType === 'grinder' ? 'CAGLI211542' : 'CDLI20051'}
            </div>
            <HeroSceneCanvas
              scrollState={scrollState}
              modelType={activeModelType}
              language={language}
              showPins={false}
              lightingPreset="studio"
              centerInViewport={true}
            />
          </div>
        </div>
      </section>

      {/* 3. BLUEPRINT PRODUCT CARDS GRID (rounded-none, 1px borders) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-6 pb-12">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-[20px] lg:text-[26px] uppercase text-[#111317]">
            {t(language, 'toolsCatalog')}
          </h2>
          <Link to="/products" className="font-ibm-mono text-[11px] font-bold text-[#111317] underline">
            {t(language, 'allLink')}
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D4D7DD]">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[340px] bg-white border-r border-b border-[#D4D7DD] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D4D7DD]">
            {products.slice(0, 8).map((product) => (
              <BlueprintProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
