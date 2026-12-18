import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { HudCrosshairs } from '../components/HudCrosshairs';
import { apiFetch } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { language, cart, user, clearCart } = useAppStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+998 ');
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [city, setCity] = useState('Toshkent');
  const [address, setAddress] = useState(user?.default_address || '');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'click' | 'payme'>('cash');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = deliveryMethod === 'courier' && subtotal < 500_000 ? 30_000 : 0;
  const total = subtotal + deliveryFee;

  if (cart.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const order = await apiFetch<Order>('/orders/', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_method: deliveryMethod,
          city,
          address: deliveryMethod === 'courier' ? address : 'Do‘kondan olib ketish',
          payment_method: paymentMethod,
          comment,
          items: cart.map((i) => ({
            product_id: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });
      navigate(`/order-success/${order.order_number}`, { replace: true, state: { order } });
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Buyurtma yuborishda xatolik');
      setSubmitting(false);
    }
  };

  return (
    <div className="store-wrap checkout-page py-6 lg:py-8 flex flex-col gap-5">
      <h1 className="font-display font-bold text-[24px] lg:text-[32px] uppercase text-[var(--text-primary)]">
        {t(language, 'checkoutTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="hud-surface rounded-[16px] p-5 flex flex-col gap-3.5 relative">
            <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
            <h2 className="font-mono-tech text-[12px] uppercase text-accent font-bold">
              // {t(language, 'contactInfo')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="checkout-name" className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                  {t(language, 'fullName')}
                </label>
                <input
                  id="checkout-name"
                  autoComplete="name"
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                  {t(language, 'phone')}
                </label>
                <input
                  id="checkout-phone"
                  autoComplete="tel"
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] font-mono-tech focus:outline-none focus:border-[#FDB913]"
                />
              </div>
            </div>
          </div>

          <div className="hud-surface rounded-[16px] p-5 flex flex-col gap-3.5">
            <h2 className="font-mono-tech text-[12px] uppercase text-accent font-bold">
              // {t(language, 'deliveryMethod')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={deliveryMethod === 'courier'}
                onClick={() => setDeliveryMethod('courier')}
                className={`min-h-[46px] px-4 rounded-[10px] border text-[13px] font-bold text-left cursor-pointer ${
                  deliveryMethod === 'courier'
                    ? 'bg-[#FDB913]/15 border-[#FDB913] text-[var(--text-primary)]'
                    : 'hud-muted text-[var(--text-muted)]'
                }`}
              >
                {t(language, 'courier')}
              </button>
              <button
                type="button"
                aria-pressed={deliveryMethod === 'pickup'}
                onClick={() => setDeliveryMethod('pickup')}
                className={`min-h-[46px] px-4 rounded-[10px] border text-[13px] font-bold text-left cursor-pointer ${
                  deliveryMethod === 'pickup'
                    ? 'bg-[#FDB913]/15 border-[#FDB913] text-[var(--text-primary)]'
                    : 'hud-muted text-[var(--text-muted)]'
                }`}
              >
                {t(language, 'pickup')}
              </button>
            </div>

            {deliveryMethod === 'courier' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="checkout-city" className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                    {t(language, 'city')}
                  </label>
                  <input
                    id="checkout-city"
                    autoComplete="address-level2"
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-address" className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                    {t(language, 'address')}
                  </label>
                  <input
                    id="checkout-address"
                    autoComplete="street-address"
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="hud-surface rounded-[16px] p-5 flex flex-col gap-3.5">
            <h2 className="font-mono-tech text-[12px] uppercase text-accent font-bold">
              // {t(language, 'paymentMethod')}
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  ['cash', t(language, 'cash')],
                  ['click', 'Click'],
                  ['payme', 'Payme'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={paymentMethod === val}
                  onClick={() => setPaymentMethod(val)}
                  className={`min-h-[44px] px-3 rounded-[10px] border text-[12px] font-bold cursor-pointer ${
                    paymentMethod === val
                      ? 'bg-[#FDB913]/15 border-[#FDB913] text-[var(--text-primary)]'
                      : 'hud-muted text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="checkout-comment" className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                {t(language, 'comment')}
              </label>
              <textarea
                id="checkout-comment"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full hud-muted rounded-[10px] px-3.5 py-2 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="hud-surface rounded-[16px] p-5 flex flex-col gap-3 lg:sticky lg:top-24 relative">
            <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--text-muted)]">{t(language, 'subtotal')}</span>
              <span className="font-mono-tech font-bold">{formatPrice(subtotal, language)}</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--text-muted)]">{t(language, 'deliveryFee')}</span>
              <span className="font-mono-tech font-bold text-emerald-500">
                {deliveryFee === 0 ? t(language, 'free') : formatPrice(deliveryFee, language)}
              </span>
            </div>
            <div className="border-t border-[var(--border-hud)] pt-3 flex items-center justify-between">
              <span className="font-display font-bold text-[15px]">{t(language, 'total')}</span>
              <span className="font-mono-tech font-extrabold text-[20px] text-accent">
                {formatPrice(total, language)}
              </span>
            </div>

            {error && <p role="alert" className="text-[12px] text-red-500 font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="store-btn checkout-submit mt-1"
            >
              {submitting ? '...' : t(language, 'confirmOrder')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
