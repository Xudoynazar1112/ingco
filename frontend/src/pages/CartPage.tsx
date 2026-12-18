import { productImage } from '../lib/workshop';
import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HudCrosshairs } from '../components/HudCrosshairs';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export const CartPage: React.FC = () => {
  const { language, cart, updateCartQty, removeFromCart } = useAppStore();

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = subtotal > 0 && subtotal < 500_000 ? 30_000 : 0;
  const total = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="store-wrap py-12">
        <div className="hud-surface beam-border rounded-[16px] p-8 lg:p-12 text-center flex flex-col items-center gap-3 max-w-[480px] mx-auto relative">
          <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
          <div className="size-16 rounded-full hud-muted flex items-center justify-center">
            <ShoppingBag className="size-7 text-accent" />
          </div>
          <h1 className="font-display font-bold text-[20px] uppercase text-[var(--text-primary)]">
            {t(language, 'emptyCartTitle')}
          </h1>
          <p className="text-[13px] text-[var(--text-muted)] max-w-[300px]">
            {t(language, 'emptyCartDesc')}
          </p>
          <Link
            to="/catalog"
            className="beam-btn bg-[#FDB913] hover:bg-[#ffca3a] transition-colors min-h-[46px] px-6 rounded-[10px] inline-flex items-center font-display font-bold text-[13px] uppercase text-[#0F1115] mt-2"
          >
            {t(language, 'goToCatalog')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="store-wrap py-6 lg:py-8 flex flex-col gap-5">
      <h1 className="font-display font-bold text-[24px] lg:text-[32px] uppercase text-[var(--text-primary)]">
        {t(language, 'cartTitle')}{' '}
        <span className="font-mono-tech text-accent">
          ({cart.reduce((s, i) => s + i.quantity, 0)})
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 flex flex-col gap-3">
          {cart.map(({ product, quantity }) => {
            const title = language === 'ru' ? product.name_ru : product.name_uz;
            return (
              <div
                key={product.id}
                className="hud-surface rounded-[14px] p-3 flex gap-2 sm:gap-3.5 items-center"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="size-[60px] sm:size-[76px] lg:size-[92px] rounded-[10px] hud-muted p-2 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={productImage(product)}
                    alt={title}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-display font-bold text-[14px] lg:text-[15px] text-[var(--text-primary)] line-clamp-2 hover:text-accent"
                    >
                      {title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={t(language, 'navCart') + ' · × ' + title}
                      className="p-1.5 text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">{product.sku}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                    <p className="font-mono-tech font-extrabold text-[15px] lg:text-[17px] text-accent">
                      {formatPrice(product.price * quantity, language)}
                    </p>

                    <div className="flex items-center hud-muted rounded-[9px] h-[44px]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        aria-label="−"
                        className="w-9 sm:w-11 h-full flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono-tech font-bold text-[13px]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        aria-label="+"
                        className="w-9 sm:w-11 h-full flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4">
          <div className="hud-surface rounded-[16px] p-5 flex flex-col gap-3.5 lg:sticky lg:top-24 relative">
            <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--text-muted)]">{t(language, 'subtotal')}</span>
              <span className="font-mono-tech font-bold text-[var(--text-primary)]">
                {formatPrice(subtotal, language)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--text-muted)]">{t(language, 'deliveryFee')}</span>
              <span className="font-mono-tech font-bold text-emerald-500">
                {deliveryFee === 0 ? t(language, 'free') : formatPrice(deliveryFee, language)}
              </span>
            </div>
            <div className="border-t border-[var(--border-hud)] pt-3 flex items-center justify-between">
              <span className="font-display font-bold text-[15px] text-[var(--text-primary)]">
                {t(language, 'total')}
              </span>
              <span className="font-mono-tech font-extrabold text-[20px] text-accent">
                {formatPrice(total, language)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="store-btn checkout-submit mt-1"
            >
              {t(language, 'checkoutBtn')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
