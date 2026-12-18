import React, { useState } from 'react';
import { Briefcase, Check, Plus, Sparkles } from 'lucide-react';
import { formatPrice } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Product } from '../../types';
import { HudCrosshairs } from '../HudCrosshairs';

interface KitItem {
  id: string;
  sku: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  price: number;
  image: string;
}

const KIT_SLOTS: KitItem[] = [
  {
    id: 'drill',
    sku: 'CDLI20051',
    nameUz: '20V Shurupovert',
    nameRu: 'Шуруповёрт 20В',
    nameEn: '20V Cordless Drill',
    price: 745000,
    image: '/assets/figma/0eef287328bbe17c.png',
  },
  {
    id: 'grinder',
    sku: 'CAGLI211542',
    nameUz: '20V Bolgarka',
    nameRu: 'УШМ 20В',
    nameEn: '20V Angle Grinder',
    price: 633000,
    image: '/assets/figma/4d5ae74252376d5f.png',
  },
  {
    id: 'perforator',
    sku: 'RGH9028',
    nameUz: 'Perforator 800W',
    nameRu: 'Перфоратор 800Вт',
    nameEn: 'Rotary Hammer 800W',
    price: 482000,
    image: '/assets/figma/1639d52650c4de0b.png',
  },
  {
    id: 'laser',
    sku: 'HLL156508',
    nameUz: '3D Lazer Nivelir',
    nameRu: 'Лазерный уровень 3D',
    nameEn: '3D Laser Level',
    price: 1240000,
    image: '/assets/figma/d20d73a4fbc6d894.png',
  },
];

export const MasterKitBuilder: React.FC<{ products: Product[] }> = ({ products }) => {
  const { language, addToCart } = useAppStore();
  const [selectedIds, setSelectedIds] = useState<string[]>(['drill', 'grinder']);
  const [added, setAdded] = useState(false);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const getName = (item: KitItem) =>
    language === 'ru' ? item.nameRu : language === 'en' ? item.nameEn : item.nameUz;

  const selectedItems = KIT_SLOTS.filter((s) => selectedIds.includes(s.id));
  const rawTotal = selectedItems.reduce((sum, i) => sum + i.price, 0);
  const discountActive = selectedItems.length >= 2;
  const finalTotal = discountActive ? Math.round(rawTotal * 0.85) : rawTotal;
  const savedAmount = rawTotal - finalTotal;

  const handleAddKit = () => {
    selectedItems.forEach((slot) => {
      const matched = products.find((p) => p.sku === slot.sku);
      if (matched) {
        addToCart(
          discountActive ? { ...matched, price: Math.round(matched.price * 0.85) } : matched,
          1
        );
      }
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <section className="relative z-20 max-w-[1360px] mx-auto px-4 lg:px-6 py-12 lg:py-16">
      <div className="hud-surface rounded-[2px] p-5 lg:p-10 relative overflow-hidden">
        <HudCrosshairs className="text-[var(--text-muted)] opacity-40" />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#FDB913]/15 border border-[#FDB913]/40 px-3 py-1 rounded-[6px] mb-3">
              <Briefcase className="size-3.5 text-[#FDB913]" />
              <span className="font-mono-tech text-[10px] font-bold text-[#FDB913] uppercase">
                MASTER KIT BUILDER // -15% BUNDLE
              </span>
            </div>
            <h2 className="font-display font-bold text-[28px] lg:text-[42px] uppercase text-[var(--text-primary)] leading-tight">
              {language === 'ru'
                ? 'Собери Набор Мастера'
                : language === 'en'
                  ? 'Build Your Master Kit'
                  : 'Usta To‘plamini Yig‘ing'}
            </h2>
          </div>

          <p className="font-mono-tech text-[12px] text-[var(--text-muted)] max-w-[360px]">
            {language === 'ru'
              ? 'Выберите от 2 инструментов в кейс — получите мгновенную скидку -15% на весь комплект.'
              : language === 'en'
                ? 'Select 2 or more tools into your INGCO case and unlock an instant -15% bundle discount.'
                : 'Chemodanga kamida 2 ta asbob tanlang — barcha to‘plamga avtomatik -15% chegirma oling.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 hud-surface rounded-[16px] p-4 lg:p-6 relative">
            <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--text-muted)] mb-3">
              <span>INGCO HEAVY-DUTY TOOLBOX CASE</span>
              <span className="text-[#FDB913] font-bold">
                {selectedItems.length} / {KIT_SLOTS.length} SLOTS FILLED
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {KIT_SLOTS.map((slot) => {
                const active = selectedIds.includes(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleItem(slot.id)}
                    className={`rounded-[2px] p-3 border transition-colors flex flex-col items-center text-center cursor-pointer ${
                      active
                        ? 'bg-[#FDB913]/10 border-[#FDB913]'
                        : 'hud-muted border-dashed opacity-60 hover:opacity-95'
                    }`}
                  >
                    <div className="h-[78px] w-full flex items-center justify-center mb-2">
                      <img
                        src={slot.image}
                        alt={slot.nameUz}
                        className={`h-full w-full object-contain transition-transform duration-300 ${
                          active ? 'scale-105' : 'grayscale'
                        }`}
                      />
                    </div>
                    <p className="font-display font-bold text-[12px] text-[var(--text-primary)]">
                      {getName(slot)}
                    </p>
                    <p className="font-mono-tech text-[11px] text-[#FDB913] font-bold mt-0.5">
                      {formatPrice(slot.price, language)}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 font-mono-tech text-[9px] px-2 py-0.5 rounded hud-surface text-[var(--text-primary)]">
                      {active ? (
                        <>
                          <Check className="size-3 text-[#FDB913]" /> IN CASE
                        </>
                      ) : (
                        <>
                          <Plus className="size-3" /> ADD TO CASE
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 hud-surface rounded-[16px] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hud)] pb-3">
              <span className="font-mono-tech text-[11px] text-[var(--text-muted)] uppercase">
                KIT SUMMARY
              </span>
              {discountActive && (
                <span className="inline-flex items-center gap-1 bg-[#FDB913] text-[#0F1115] font-mono-tech text-[10px] font-extrabold px-2.5 py-0.5 rounded-[5px]">
                  <Sparkles className="size-3" /> -15% APPLIED
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2 min-h-[96px]">
              {selectedItems.length === 0 ? (
                <p className="text-[13px] text-[var(--text-muted)]">
                  {language === 'ru'
                    ? 'Выберите инструменты слева'
                    : language === 'en'
                      ? 'Select tools on the left'
                      : 'Chapdan asboblarni tanlang'}
                </p>
              ) : (
                selectedItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-[13px]">
                    <span className="text-[var(--text-primary)] font-medium">{getName(item)}</span>
                    <span className="font-mono-tech text-[var(--text-muted)]">
                      {formatPrice(item.price, language)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[var(--border-hud)] pt-3 flex flex-col gap-1.5">
              {discountActive && (
                <div className="flex items-center justify-between font-mono-tech text-[12px] text-emerald-500 font-bold">
                  <span>
                    {language === 'ru'
                      ? 'Скидка (-15%):'
                      : language === 'en'
                        ? 'Kit Discount (-15%):'
                        : 'To‘plam chegirmasi (-15%):'}
                  </span>
                  <span>-{formatPrice(savedAmount, language)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-[15px] text-[var(--text-primary)]">
                  {language === 'ru'
                    ? 'Итого за набор'
                    : language === 'en'
                      ? 'Kit Total'
                      : 'To‘plam narxi'}
                </span>
                <span className="font-mono-tech font-extrabold text-[22px] text-[#FDB913]">
                  {formatPrice(finalTotal, language)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleAddKit}
              className="w-full min-h-[48px] rounded-[10px] bg-[#FDB913] hover:bg-[#ffca3a] disabled:opacity-40 transition-colors font-display font-bold text-[14px] uppercase tracking-wider text-[#0F1115] cursor-pointer"
            >
              {added
                ? language === 'ru'
                  ? '✓ ДОБАВЛЕНО В КОРЗИНУ'
                  : language === 'en'
                    ? '✓ ADDED TO CART'
                    : '✓ SAVATGA QO‘SHILDI'
                : language === 'ru'
                  ? 'ДОБАВИТЬ НАБОР В КОРЗИНУ'
                  : language === 'en'
                    ? 'ADD KIT TO CART'
                    : 'TO‘PLAMNI SAVATGA QO‘SHISH'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
