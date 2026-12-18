import type { Language, Product } from '../types';

export const featuredDrill = 'akkumulyatorli-shurupovert-20v';
export const drillIllustration = '/assets/products/cdli20051-illustration.svg';
export const rotaryHammerPhoto = '/assets/products/rgh9028.jpg';

export function productImage(product: Product) {
  if (product.slug === featuredDrill) return drillIllustration;
  if (product.sku === 'RGH9028' && product.image_url === '/assets/figma/1639d52650c4de0b.png') return rotaryHammerPhoto;
  return product.image_url;
}

const jobs = {
  concrete: {
    name: { uz: 'Beton teshish', ru: 'Сверление бетона', en: 'Drill concrete' },
    matches: {
      'uch-rejimli-perforator': 'concrete',
    },
  },
  furniture: {
    name: { uz: 'Mebel yig‘ish', ru: 'Сборка мебели', en: 'Assemble furniture' },
    matches: {
      [featuredDrill]: 'driver',
    },
  },
  metal: {
    name: { uz: 'Metall kesish', ru: 'Резка металла', en: 'Cut metal' },
    matches: {
      'metall-kesish-diski-115mm-toplam': 'metal',
      'akkumulyatorli-burchakli-silliqlash-mashinasi': 'grinder',
    },
  },
} as const;

export type Job = keyof typeof jobs;
export type MatchReason = 'concrete' | 'driver' | 'grinder' | 'metal';
export const jobIds: Job[] = ['concrete', 'furniture', 'metal'];
export function jobName(job: Job, language: Language) {
  return jobs[job].name[language];
}
export function jobMatch(job: Job, slug: string): MatchReason | undefined {
  return (jobs[job].matches as Partial<Record<string, MatchReason>>)[slug];
}

const matchSpecs: Record<MatchReason, string> = {
  concrete: 'Maks. burg‘ulash (beton)',
  driver: 'Maks. aylanish momenti',
  grinder: 'Disk diametri',
  metal: 'Diametr',
};

export function matchValue(reason: MatchReason, product: Product) {
  return product.specs?.find((spec) => spec.label_uz === matchSpecs[reason])?.value;
}
