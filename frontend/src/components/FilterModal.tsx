import React, { useState } from 'react';
import { X } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';

export interface FilterValues {
  minPrice: string;
  maxPrice: string;
  powerType: string;
  inStock: boolean;
  ordering: string;
}

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  values: FilterValues;
  onApply: (next: FilterValues) => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  open,
  onClose,
  values,
  onApply,
}) => {
  const { language } = useAppStore();
  const [draft, setDraft] = useState<FilterValues>(values);

  if (!open) return null;

  const powerOptions = [
    { value: '', label: language === 'ru' ? 'Все' : 'Barchasi' },
    { value: 'battery', label: language === 'ru' ? 'Аккумулятор (20V)' : 'Akkumulyator (20V)' },
    { value: 'corded', label: language === 'ru' ? 'Сетевой (220V)' : 'Elektr tarmoq (220V)' },
    { value: 'manual', label: language === 'ru' ? 'Ручной' : 'Qo‘l asbobi' },
    { value: 'accessory', label: language === 'ru' ? 'Расходники' : 'Sarf materiali' },
  ];

  const sortOptions = [
    { value: '', label: language === 'ru' ? 'По умолчанию' : 'Standart' },
    { value: 'price', label: language === 'ru' ? 'Сначала дешевле' : 'Arzonidan qimmatiga' },
    { value: '-price', label: language === 'ru' ? 'Сначала дороже' : 'Qimmatidan arzoniga' },
    { value: '-created_at', label: language === 'ru' ? 'Новинки' : 'Yangi kelganlar' },
  ];

  const handleReset = () => {
    const empty: FilterValues = {
      minPrice: '',
      maxPrice: '',
      powerType: '',
      inStock: false,
      ordering: '',
    };
    setDraft(empty);
    onApply(empty);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end lg:items-center justify-center">
      <div role="dialog" aria-modal="true" aria-label={t(language, 'filters')} className="hud-surface w-full max-w-[540px] rounded-t-[20px] lg:rounded-[16px] p-5 flex flex-col gap-5 max-h-[90dvh] pb-[max(20px,env(safe-area-inset-bottom))] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[var(--border-hud)] pb-3">
          <h3 className="font-display font-bold text-[18px] uppercase text-[var(--text-primary)]">
            {t(language, 'filters')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'ru' ? 'Закрыть' : language === 'en' ? 'Close' : 'Yopish'}
            className="size-11 rounded-[10px] hud-muted flex items-center justify-center cursor-pointer text-[var(--text-primary)]"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
            {t(language, 'sort')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDraft({ ...draft, ordering: opt.value })}
                className={`min-h-[40px] px-3 rounded-[10px] border text-[12px] font-semibold cursor-pointer ${
                  draft.ordering === opt.value
                    ? 'bg-[#FDB913] border-[#FDB913] text-[#0F1115]'
                    : 'hud-muted text-[var(--text-muted)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
            {language === 'ru' ? 'Тип питания' : language === 'en' ? 'Power type' : 'Quvvat turi'}
          </label>
          <div className="flex flex-wrap gap-2">
            {powerOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDraft({ ...draft, powerType: opt.value })}
                className={`min-h-[38px] px-3 rounded-[10px] border text-[12px] font-semibold cursor-pointer ${
                  draft.powerType === opt.value
                    ? 'bg-[#FDB913] border-[#FDB913] text-[#0F1115]'
                    : 'hud-muted text-[var(--text-muted)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
            {language === 'ru' ? 'Цена (сум)' : language === 'en' ? 'Price (UZS)' : 'Narx oralig‘i (so‘m)'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder={language === 'ru' ? 'От' : language === 'en' ? 'Min' : 'Dan'}
              value={draft.minPrice}
              onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
              className="hud-muted min-w-0 rounded-[10px] px-3 py-2.5 text-base text-[var(--text-primary)] font-mono-tech focus:outline-none focus:border-[#FDB913]"
            />
            <input
              type="number"
              placeholder={language === 'ru' ? 'До' : language === 'en' ? 'Max' : 'Gacha'}
              value={draft.maxPrice}
              onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
              className="hud-muted min-w-0 rounded-[10px] px-3 py-2.5 text-base text-[var(--text-primary)] font-mono-tech focus:outline-none focus:border-[#FDB913]"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.inStock}
            onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
            className="size-5 accent-[#FDB913] rounded"
          />
          <span className="text-[14px] font-semibold text-[var(--text-primary)]">
            {t(language, 'inStockOnly')}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[46px] rounded-[10px] border border-[var(--border-hud)] font-bold text-[13px] text-[var(--text-primary)] cursor-pointer"
          >
            {t(language, 'reset')}
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="min-h-[46px] rounded-[10px] bg-[#FDB913] font-bold text-[13px] text-[#0F1115] cursor-pointer"
          >
            {t(language, 'apply')}
          </button>
        </div>
      </div>
    </div>
  );
};
