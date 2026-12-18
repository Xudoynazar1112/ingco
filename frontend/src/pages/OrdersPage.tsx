import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { Order } from '../types';

export const OrdersPage: React.FC = () => {
  const { language, accessToken } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => apiFetch<{ results: Order[] }>('/orders/'),
    enabled: Boolean(accessToken),
  });

  const orders = data?.results ?? [];

  if (!accessToken) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12 text-center">
        <div className="hud-surface rounded-[16px] p-8 max-w-[420px] mx-auto flex flex-col gap-3">
          <p className="font-bold text-[16px] text-[var(--text-primary)]">{t(language, 'loginDesc')}</p>
          <Link
            to="/login"
            className="bg-[#FDB913] min-h-[44px] rounded-[10px] flex items-center justify-center font-bold text-[13px] text-[#0F1115]"
          >
            {t(language, 'loginTitle')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[780px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex flex-col gap-4">
      <h1 className="font-display font-bold text-[24px] uppercase text-[var(--text-primary)]">
        {t(language, 'myOrders')}
      </h1>

      {isLoading ? (
        <div className="h-[140px] hud-surface rounded-[14px] animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="hud-surface rounded-[16px] p-8 text-center flex flex-col items-center gap-3">
          <p className="font-bold text-[15px] text-[var(--text-muted)]">
            {language === 'ru'
              ? 'У вас пока нет заказов'
              : language === 'en'
                ? 'No orders yet'
                : 'Hozircha buyurtmalar yo‘q'}
          </p>
          <Link
            to="/catalog"
            className="bg-[#FDB913] min-h-[44px] px-5 rounded-[10px] inline-flex items-center font-bold text-[13px] text-[#0F1115]"
          >
            {t(language, 'goToCatalog')}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="hud-surface rounded-[14px] p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech font-extrabold text-[15px] text-accent">
                  {order.order_number}
                </span>
                <span className="bg-[#FDB913]/15 border border-[#FDB913]/40 text-accent font-mono-tech text-[11px] font-bold px-2.5 py-0.5 rounded-[6px] uppercase">
                  {order.status}
                </span>
              </div>
              <div className="text-[12px] text-[var(--text-muted)]">
                {order.items.map((item) => (
                  <p key={item.id}>
                    {item.product_name} × {item.quantity}
                  </p>
                ))}
              </div>
              <div className="border-t border-[var(--border-hud)] pt-2 flex items-center justify-between text-[13px]">
                <span className="font-mono-tech text-[var(--text-muted)]">
                  {new Date(order.created_at).toLocaleDateString()}
                </span>
                <span className="font-mono-tech font-extrabold text-[var(--text-primary)]">
                  {formatPrice(order.total, language)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
