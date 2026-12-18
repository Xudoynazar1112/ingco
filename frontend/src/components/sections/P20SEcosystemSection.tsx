import React, { useState } from 'react';
import { BatteryCharging, CheckCircle2, Zap } from 'lucide-react';
import { formatPrice } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { HudCrosshairs } from '../HudCrosshairs';

const P20S_TOOLS = [
  {
    id: 'drill',
    code: 'CDLI20051',
    nameUz: 'Brushless Shurupovert',
    nameRu: 'Бесщеточный шуруповёрт',
    nameEn: 'Brushless Cordless Drill',
    spec: '55 Nm · 20V',
    barePrice: 495000,
    kitPrice: 745000,
    image: '/assets/figma/0eef287328bbe17c.png',
  },
  {
    id: 'grinder',
    code: 'CAGLI211542',
    nameUz: 'Burchakli Bolgarka',
    nameRu: 'Угловая шлифмашина',
    nameEn: '20V Angle Grinder',
    spec: '115 mm · 8500 RPM',
    barePrice: 445000,
    kitPrice: 633000,
    image: '/assets/figma/4d5ae74252376d5f.png',
  },
  {
    id: 'hammer',
    code: 'CRHLI20228',
    nameUz: 'SDS-Plus Perforator',
    nameRu: 'Перфоратор SDS-Plus',
    nameEn: 'SDS-Plus Rotary Hammer',
    spec: '2.5 J · 20V',
    barePrice: 680000,
    kitPrice: 960000,
    image: '/assets/figma/1639d52650c4de0b.png',
  },
  {
    id: 'trimmer',
    code: 'CGTLI20328',
    nameUz: 'Bog‘ Trimmeri',
    nameRu: 'Садовый триммер',
    nameEn: '20V Grass Trimmer',
    spec: '300 mm · 20V',
    barePrice: 480000,
    kitPrice: 690000,
    image: '/assets/figma/e171aadbdea61808.png',
  },
  {
    id: 'light',
    code: 'CWLI2038',
    nameUz: 'LED Ishchi Fonar',
    nameRu: 'Светодиодный фонарь',
    nameEn: '20V LED Work Light',
    spec: '270 lm · 5W',
    barePrice: 245000,
    kitPrice: 375000,
    image: '/assets/figma/df50222b31fbecc8.png',
  },
];

export const P20SEcosystemSection: React.FC = () => {
  const { language } = useAppStore();
  const [selectedId, setSelectedId] = useState(P20S_TOOLS[0].id);
  const active = P20S_TOOLS.find((t) => t.id === selectedId) || P20S_TOOLS[0];
  const savings = active.kitPrice - active.barePrice;

  const getName = (t: (typeof P20S_TOOLS)[number]) =>
    language === 'ru' ? t.nameRu : language === 'en' ? t.nameEn : t.nameUz;

  return (
    <section
      id="p20s-section"
      className="relative z-20 max-w-[1360px] mx-auto px-4 lg:px-6 py-12 lg:py-20"
    >
      <div className="hud-surface rounded-[2px] p-5 lg:p-10 relative overflow-hidden">
        <HudCrosshairs className="text-[var(--text-muted)] opacity-40" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 self-start bg-[#FDB913]/15 border border-[#FDB913]/40 px-3 py-1 rounded-[6px]">
              <BatteryCharging className="size-4 text-[#FDB913]" />
              <span className="font-mono-tech text-[11px] font-bold text-[#FDB913] uppercase">
                P20S // 20V SHARE SYSTEM
              </span>
            </div>

            <h2 className="font-display font-bold text-[28px] lg:text-[42px] leading-[1.05] uppercase text-[var(--text-primary)]">
              {language === 'ru'
                ? '1 Аккумулятор — 300+ инструментов'
                : language === 'en'
                  ? '1 Battery — 300+ Tools'
                  : 'Bitta Batareya — 300+ Asbob'}
            </h2>

            <p className="text-[14px] lg:text-[15px] text-[var(--text-muted)] leading-relaxed">
              {language === 'ru'
                ? 'Купите один комплект с аккумулятором 20V, а все остальные инструменты берите без батареи — экономьте до 35% на каждой покупке.'
                : language === 'en'
                  ? 'Buy one 20V battery kit once, then expand your workshop with bare tools at up to 35% lower cost.'
                  : 'Bir marta 20V akkumulyatorli to‘plam oling, keyingi barcha P20S asboblarini batareyasiz (arzonroq) xarid qiling.'}
            </p>

            <div className="hud-surface rounded-[14px] p-4 flex flex-col gap-3 mt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] text-[#FDB913] font-bold">
                  DOCKED: {active.code}
                </span>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-emerald-500 font-bold">
                  <CheckCircle2 className="size-3.5" />
                  100% COMPATIBLE
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="size-20 rounded-[10px] hud-muted p-2 shrink-0 flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-[#FDB913]/15 blur-md rounded-full" />
                  <img
                    src={active.image}
                    alt={active.nameUz}
                    className="relative z-10 w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-[16px] text-[var(--text-primary)] truncate">
                    {getName(active)}
                  </p>
                  <p className="font-mono-tech text-[11px] text-[var(--text-muted)]">{active.spec}</p>
                  <div className="flex items-baseline gap-2.5 mt-1.5">
                    <span className="font-mono-tech font-extrabold text-[17px] text-[#FDB913]">
                      {formatPrice(active.barePrice, language)}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[var(--text-muted)] line-through">
                      {formatPrice(active.kitPrice, language)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-hud)] pt-2.5 flex items-center justify-between font-mono-tech text-[11px]">
                <span className="text-[var(--text-muted)]">
                  {language === 'ru'
                    ? 'Экономия без АКБ:'
                    : language === 'en'
                      ? 'Bare-tool savings:'
                      : 'Batareyasiz tejash:'}
                </span>
                <span className="text-emerald-500 font-bold">
                  -{formatPrice(savings, language)}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono-tech text-[11px] text-[var(--text-muted)]">
              <span>SELECT BARE TOOL TO DOCK 20V BATTERY</span>
              <span className="text-[#FDB913] inline-flex items-center gap-1 font-bold">
                <Zap className="size-3.5" /> 20V LI-ION
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {P20S_TOOLS.map((tool) => {
                const isSelected = tool.id === selectedId;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setSelectedId(tool.id)}
                    className={`text-left rounded-[2px] p-3 border transition-colors cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-[#FDB913]/10 border-[#FDB913]'
                        : 'hud-surface hover:border-white/25'
                    }`}
                  >
                    <div className="h-[88px] w-full flex items-center justify-center mb-2">
                      <img
                        src={tool.image}
                        alt={tool.nameUz}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="font-mono-tech text-[9px] text-[#FDB913] font-bold">{tool.code}</p>
                    <p className="font-display font-bold text-[12px] text-[var(--text-primary)] truncate mt-0.5">
                      {getName(tool)}
                    </p>
                    <p className="font-mono-tech text-[11px] font-bold text-[var(--text-muted)] mt-1">
                      {formatPrice(tool.barePrice, language)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
