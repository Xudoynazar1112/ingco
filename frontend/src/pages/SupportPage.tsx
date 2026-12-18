import React, { useState } from 'react';
import { Clock, MapPin, Phone, Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export const SupportPage: React.FC = () => {
  const { language, user } = useAppStore();
  const [name, setName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '+998 ');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/auth/support/', {
        method: 'POST',
        body: JSON.stringify({ name, phone, message }),
      });
      setSent(true);
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[780px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex flex-col gap-5">
      <h1 className="font-display font-bold text-[24px] uppercase text-[var(--text-primary)]">
        {t(language, 'supportTitle')}
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a
          href="tel:+998931283030"
          className="hud-surface hover:border-[#FDB913] rounded-[14px] p-4 flex items-center gap-3"
        >
          <Phone className="size-5 text-accent shrink-0" />
          <div>
            <p className="font-mono-tech text-[10px] text-[var(--text-muted)] uppercase">Telefon</p>
            <p className="font-mono-tech text-[13px] font-bold text-[var(--text-primary)]">
              +998 93 128 30 30
            </p>
          </div>
        </a>
        <div className="hud-surface rounded-[14px] p-4 flex items-center gap-3">
          <Clock className="size-5 text-accent shrink-0" />
          <div>
            <p className="font-mono-tech text-[10px] text-[var(--text-muted)] uppercase">
              {language === 'ru' ? 'Время работы' : language === 'en' ? 'Hours' : 'Ish vaqti'}
            </p>
            <p className="font-mono-tech text-[13px] font-bold text-[var(--text-primary)]">
              09:00 – 20:00
            </p>
          </div>
        </div>
        <div className="hud-surface rounded-[14px] p-4 flex items-center gap-3">
          <MapPin className="size-5 text-accent shrink-0" />
          <div>
            <p className="font-mono-tech text-[10px] text-[var(--text-muted)] uppercase">
              {t(language, 'delivery')}
            </p>
            <p className="text-[13px] font-bold text-[var(--text-primary)]">O‘zbekiston bo‘ylab</p>
          </div>
        </div>
      </div>

      <div className="hud-surface rounded-[16px] p-5">
        <h2 className="font-display font-bold text-[17px] text-[var(--text-primary)] mb-3">
          {t(language, 'needHelpTitle')}
        </h2>

        {sent ? (
          <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-[10px] p-4 font-bold text-[13px]">
            {t(language, 'requestSent')}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t(language, 'fullName')}
                className="hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
              />
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] font-mono-tech focus:outline-none focus:border-[#FDB913]"
              />
            </div>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                language === 'ru'
                  ? 'Какой инструмент вас интересует?'
                  : language === 'en'
                    ? 'Which tool do you need help with?'
                    : 'Qaysi asbob bo‘yicha savolingiz bor?'
              }
              className="hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
            />
            <button
              type="submit"
              disabled={loading}
              className="beam-btn bg-[#FDB913] hover:bg-[#ffca3a] min-h-[46px] rounded-[10px] font-display font-bold text-[14px] uppercase text-[#0F1115] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="size-4" />
              <span>{t(language, 'sendRequest')}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
