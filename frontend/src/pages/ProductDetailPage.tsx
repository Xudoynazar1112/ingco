import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Heart, Minus, Package, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { productImage } from '../lib/workshop';
import { useAppStore } from '../store/useAppStore';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { language, addToCart, favoriteIds, toggleFavorite } = useAppStore();
  const [qty, setQty] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState('');
  const feedbackTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiFetch<Product>(`/catalog/products/${slug}/`),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="store-wrap py-7">
        <div className="h-[420px] hud-surface rounded-[16px] animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="store-wrap py-12 text-center">
        <p className="font-bold text-[16px] text-[var(--text-primary)]">
          {t(language, 'emptySearchTitle')}
        </p>
        <Link
          to="/catalog"
          className="inline-flex mt-4 bg-[#FDB913] text-[#0F1115] px-5 py-2.5 rounded-[10px] font-bold text-[13px]"
        >
          {t(language, 'goToCatalog')}
        </Link>
      </div>
    );
  }

  const isFav = favoriteIds.includes(product.id);
  const title = language === 'ru' ? product.name_ru : product.name_uz;
  const description = language === 'ru' ? product.description_ru : product.description_uz;
  const catName = language === 'ru' ? product.category_name_ru : product.category_name_uz;
  const primaryPhoto = productImage(product);
  const photos = [...new Set([primaryPhoto, ...(product.gallery ?? []).filter((photo) => photo !== product.image_url)].filter(Boolean))];
  const activePhoto = photos.includes(selectedPhoto) ? selectedPhoto : photos[0];
  const photoLabel = { uz: 'Mahsulot surati', ru: 'Фото товара', en: 'Product photo' }[language];

  const handleAdd = () => {
    addToCart(product, qty);
    setAddedToast(true);
    window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setAddedToast(false), 1800);
  };

  return (
    <div className="store-wrap product-detail py-5 lg:py-8 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Link
          to={'/products?category=' + encodeURIComponent(product.category_slug)}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--text-muted)] hover:text-accent"
        >
          <ArrowLeft className="size-4" />
          <span>{catName}</span>
        </Link>
        <span className="font-mono-tech text-[12px] text-[var(--text-muted)]">
          {t(language, 'sku')}: <span className="text-accent font-bold">{product.sku}</span>
        </span>
      </div>

      <div className="detail-layout">
        <div className="detail-image">
          <div className="detail-photo">
            {activePhoto ? <img src={activePhoto} alt={title} fetchPriority="high" /> : <Package size={48} aria-hidden="true" />}
          </div>
          {product.discount_percent > 0 && <span className="product-discount detail-discount">−{product.discount_percent}%</span>}
          <button
            type="button"
            onClick={() => toggleFavorite(product)}
            aria-label={t(language, 'navFavorites')}
            aria-pressed={isFav}
            className="absolute right-3.5 top-3.5 z-20 hud-muted rounded-[10px] size-[44px] flex items-center justify-center cursor-pointer"
          >
            <Heart
              className={`size-5 ${isFav ? 'fill-[#FDB913] text-[#FDB913]' : 'text-[var(--text-muted)]'}`}
            />
          </button>

          {photos.length > 1 && (
            <div className="detail-thumbnails" role="group" aria-label={photoLabel}>
              {photos.map((photo, index) => (
                <button type="button" key={photo} aria-label={photoLabel + ' ' + (index + 1)} aria-pressed={activePhoto === photo} onClick={() => setSelectedPhoto(photo)}>
                  <img src={photo} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-purchase">
          <div className="detail-panel">
              <div className="flex items-center justify-between gap-2">
              <span className="bg-[#FDB913] text-[#0F1115] font-mono-tech font-extrabold text-[11px] px-2.5 py-1 rounded-[6px]">
                {product.brand}
              </span>
              <span className="product-stock detail-stock" data-in-stock={product.in_stock}>
                {product.in_stock ? t(language, 'inStock') : t(language, 'outOfStock')}
              </span>
            </div>

            <h1 className="detail-title">
              {title}
            </h1>

            {description && (
              <p className="text-[14px] leading-[22px] text-[var(--text-muted)]">{description}</p>
            )}

            <div className="detail-price">
              <strong>
                {formatPrice(product.price, language)}
              </strong>
              {product.old_price != null && Number(product.old_price) > Number(product.price) && (
                <del>{formatPrice(product.old_price, language)}</del>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center hud-muted rounded-[10px] h-[48px]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="−"
                  disabled={qty <= 1}
                  className="px-3.5 h-full flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-8 text-center font-mono-tech font-bold text-[14px]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock_qty, q + 1))}
                  aria-label="+"
                  disabled={qty >= product.stock_qty}
                  className="px-3.5 h-full flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="store-btn checkout-submit flex-1 min-w-[120px]"
                disabled={!product.in_stock}
              >
                {addedToast ? (
                  <>
                    <Check className="size-4" />
                    <span>{t(language, 'addedToCart')}</span>
                  </>
                ) : (
                  <><ShoppingBag size={17} /><span>{t(language, product.in_stock ? 'addToCart' : 'outOfStock')}</span></>
                )}
              </button>
            </div>
          </div>

          <div className="detail-services">
            <div>
              <Truck className="size-5 text-accent shrink-0" />
              <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                {t(language, 'deliveryNationwide')}
              </span>
            </div>
            {product.warranty_months != null && product.warranty_months > 0 && <div>
              <ShieldCheck className="size-5 text-accent shrink-0" />
              <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                {t(language, 'warranty')}: {product.warranty_months} {t(language, 'months')}
              </span>
            </div>}
          </div>
        </div>
      </div>
      {product.specs && product.specs.length > 0 && (
        <section className="detail-specs" aria-labelledby="product-specs-heading">
          <h2 id="product-specs-heading">{t(language, 'specs')}</h2>
          <dl>
            {product.specs.map((spec, index) => (
              <div key={index}>
                <dt>{language === 'ru' ? spec.label_ru : spec.label_uz}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
