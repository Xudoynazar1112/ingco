import type { Language } from '../types';

export function formatPrice(amount: number, lang: Language = 'uz'): string {
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (lang === 'ru') return `${formatted} сум`;
  if (lang === 'en') return `${formatted} UZS`;
  return `${formatted} so‘m`;
}

export function formatCount(count: number, lang: Language = 'uz'): string {
  const formatted = count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (lang === 'ru') return `${formatted} шт`;
  if (lang === 'en') return `${formatted} items`;
  return `${formatted} ta`;
}
