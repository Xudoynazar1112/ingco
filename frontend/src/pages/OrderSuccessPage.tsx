import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { HudCrosshairs } from '../components/HudCrosshairs';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export const OrderSuccessPage: React.FC = () => {
  const { orderNumber } = useParams();
  const { language } = useAppStore();

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12">
      <div className="hud-surface beam-border rounded-[16px] p-8 text-center flex flex-col items-center gap-3 max-w-[460px] mx-auto relative">
        <HudCrosshairs className="text-[var(--text-muted)] opacity-35" />
        <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <CheckCircle2 className="size-9 text-emerald-500" />
        </div>
        <h1 className="font-display font-bold text-[22px] uppercase text-[var(--text-primary)]">
          {t(language, 'orderSuccessTitle')}
        </h1>
        <p className="font-mono-tech text-[13px] font-bold text-accent hud-muted px-4 py-1.5 rounded-[8px]">
          {t(language, 'orderNumber')}: {orderNumber}
        </p>
        <p className="text-[13px] text-[var(--text-muted)]">{t(language, 'orderSuccessDesc')}</p>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full mt-3">
          <Link
            to="/orders"
            className="flex-1 min-h-[46px] rounded-[10px] border border-[var(--border-hud)] flex items-center justify-center font-bold text-[13px] text-[var(--text-primary)]"
          >
            {t(language, 'myOrders')}
          </Link>
          <Link
            to="/"
            className="flex-1 min-h-[46px] rounded-[10px] bg-[#FDB913] flex items-center justify-center font-bold text-[13px] text-[#0F1115]"
          >
            {t(language, 'backToHome')}
          </Link>
        </div>
      </div>
    </div>
  );
};
