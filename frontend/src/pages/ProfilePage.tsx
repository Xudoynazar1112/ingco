import React from 'react';
import { ChevronRight, LogOut, Package, Phone, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export const ProfilePage: React.FC = () => {
  const { language, setLanguage, user, logout } = useAppStore();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-[640px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex flex-col gap-4">
      <h1 className="font-display font-bold text-[24px] uppercase text-[var(--text-primary)]">
        {t(language, 'profileTitle')}
      </h1>

      <div className="hud-surface rounded-[16px] p-4 flex items-center gap-3.5">
        <div className="size-12 rounded-full bg-[#FDB913]/15 border border-[#FDB913]/40 flex items-center justify-center shrink-0">
          <UserIcon className="size-6 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-[16px] text-[var(--text-primary)] truncate">
            {user.full_name || user.username}
          </p>
          <p className="font-mono-tech text-[13px] text-[var(--text-muted)]">
            {user.phone || (user.telegram_username ? `@${user.telegram_username}` : '')}
          </p>
        </div>
      </div>

      <div className="hud-surface rounded-[16px] divide-y divide-[var(--border-hud)]">
        <Link
          to="/orders"
          className="p-4 flex items-center justify-between hover:opacity-80 transition-opacity"
        >
          <div className="flex items-center gap-3">
            <Package className="size-5 text-accent" />
            <span className="font-bold text-[14px] text-[var(--text-primary)]">
              {t(language, 'myOrders')}
            </span>
          </div>
          <ChevronRight className="size-5 text-[var(--text-muted)]" />
        </Link>

        <Link
          to="/support"
          className="p-4 flex items-center justify-between hover:opacity-80 transition-opacity"
        >
          <div className="flex items-center gap-3">
            <Phone className="size-5 text-accent" />
            <span className="font-bold text-[14px] text-[var(--text-primary)]">
              {t(language, 'supportTitle')}
            </span>
          </div>
          <ChevronRight className="size-5 text-[var(--text-muted)]" />
        </Link>

        <div className="p-4 flex items-center justify-between">
          <span className="font-bold text-[14px] text-[var(--text-primary)]">
            {language === 'ru' ? 'Язык интерфейса' : language === 'en' ? 'Language' : 'Til / Язык'}
          </span>
          <div className="flex gap-1.5">
            {(['uz', 'ru', 'en'] as const).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => setLanguage(lng)}
                className={`px-3 py-1.5 rounded-[8px] font-mono-tech text-[12px] font-bold cursor-pointer ${
                  language === lng
                    ? 'bg-[#FDB913] text-[#0F1115]'
                    : 'hud-muted text-[var(--text-muted)]'
                }`}
              >
                {lng.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/');
        }}
        className="hud-surface hover:border-red-400/50 text-red-500 min-h-[46px] rounded-[12px] flex items-center justify-center gap-2 font-bold text-[14px] cursor-pointer"
      >
        <LogOut className="size-4" />
        <span>{t(language, 'logout')}</span>
      </button>
    </div>
  );
};
