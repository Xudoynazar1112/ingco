import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HudCrosshairs } from '../components/HudCrosshairs';
import { apiFetch } from '../lib/api';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { User } from '../types';

export const LoginPage: React.FC = () => {
  const { language, setAuth } = useAppStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('+998 ');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [devHint, setDevHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestSms = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ phone: string; dev_code?: string }>('/auth/sms/request/', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      setPhone(res.phone);
      if (res.dev_code) setDevHint(res.dev_code);
      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySms = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ access: string; refresh: string; user: User }>(
        '/auth/sms/verify/',
        {
          method: 'POST',
          body: JSON.stringify({ phone, code, full_name: fullName }),
        }
      );
      setAuth(res.user, res.access, res.refresh);
      navigate('/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kod noto‘g‘ri');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-12">
      <div className="hud-surface beam-border rounded-[16px] p-6 max-w-[420px] mx-auto flex flex-col gap-4 relative">
        <HudCrosshairs className="text-[var(--text-muted)] opacity-40" />
        <h1 className="font-display font-bold text-[22px] uppercase text-[var(--text-primary)]">
          {step === 'phone' ? t(language, 'loginTitle') : t(language, 'verifyTitle')}
        </h1>
        <p className="text-[13px] text-[var(--text-muted)]">
          {step === 'phone' ? t(language, 'loginDesc') : `${t(language, 'verifyDesc')} (${phone})`}
        </p>

        {step === 'phone' ? (
          <form onSubmit={handleRequestSms} className="flex flex-col gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                {t(language, 'fullName')}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sardorbek"
                className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[#FDB913]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                {t(language, 'phone')}
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full hud-muted rounded-[10px] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] font-mono-tech focus:outline-none focus:border-[#FDB913]"
              />
            </div>

            {error && <p className="text-[12px] text-red-500 font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="beam-btn bg-[#FDB913] hover:bg-[#ffca3a] min-h-[46px] rounded-[10px] font-display font-bold text-[14px] uppercase text-[#0F1115] cursor-pointer mt-1"
            >
              {loading ? '...' : t(language, 'sendSms')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySms} className="flex flex-col gap-3">
            {devHint && (
              <div className="bg-[#FDB913]/15 border border-[#FDB913]/50 rounded-[10px] px-3 py-2 font-mono-tech text-[12px] font-bold text-accent">
                DEV SMS KOD: {devHint}
              </div>
            )}
            <input
              required
              type="text"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="1234"
              className="w-full hud-muted rounded-[10px] px-3.5 py-3 text-center tracking-[0.4em] font-mono-tech font-extrabold text-[20px] text-accent focus:outline-none focus:border-[#FDB913]"
            />

            {error && <p className="text-[12px] text-red-500 font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="beam-btn bg-[#FDB913] hover:bg-[#ffca3a] min-h-[46px] rounded-[10px] font-display font-bold text-[14px] uppercase text-[#0F1115] cursor-pointer"
            >
              {loading ? '...' : t(language, 'verifyBtn')}
            </button>

            <button
              type="button"
              onClick={() => setStep('phone')}
              className="font-mono-tech text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ← {t(language, 'phone')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
