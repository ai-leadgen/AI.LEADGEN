import type { Language } from './content';
import { x, type XKey } from './i18n';

// Target regions. Buyer counts are the owner's published figures; rate converts sample USD budgets to local currency.
export const regions = [
  { key: 'global', flag: '🌍', en: 'Global', count: 1_280_000, currency: 'USD', rate: 1 },
  { key: 'tw', flag: '🇹🇼', en: 'Taiwan', count: 145_200, currency: 'TWD', rate: 32 },
  { key: 'us', flag: '🇺🇸', en: 'USA', count: 380_500, currency: 'USD', rate: 1 },
  { key: 'jp', flag: '🇯🇵', en: 'Japan', count: 192_400, currency: 'JPY', rate: 150 },
  { key: 'kr', flag: '🇰🇷', en: 'South Korea', count: 168_900, currency: 'KRW', rate: 1350 },
  { key: 'sgmy', flag: '🇸🇬', en: '', count: 118_300, currency: 'SGD', rate: 1.35 },
  { key: 'hkmo', flag: '🇭🇰', en: '', count: 105_600, currency: 'HKD', rate: 7.8 },
] as const;
export type Region = typeof regions[number];
export type RegionKey = Region['key'];
export const regionOf = (key: string | undefined): Region => regions.find(region => region.key === key) ?? regions[0];

const budgetsUsd = [300, 800, 1500, 3000, 5000];

/** "🇹🇼 台灣 (Taiwan - 145,200+ 精準買家)"; the English name is dropped where it would repeat. */
export function regionLabel(region: Region, lang: Language): string {
  const name = x(`r_${region.key}` as XKey, lang);
  const english = lang !== 2 && region.en ? `${region.en} - ` : '';
  return `${region.flag} ${name} (${english}${region.count.toLocaleString('en-US')}+ ${x('buyersUnit', lang)})`;
}

/** The local city, budget in local currency, regional pain point and payment habit shown on one buyer card. */
export function regionDetail(region: Region, leadId: number, lang: Language) {
  const cities = x(`c_${region.key}` as XKey, lang).split('|').map(city => city.trim());
  const amount = Math.round((budgetsUsd[leadId % budgetsUsd.length] ?? 800) * region.rate / 100) * 100;
  return {
    city: cities[leadId % cities.length] ?? '',
    budget: new Intl.NumberFormat('en-US', { style: 'currency', currency: region.currency, maximumFractionDigits: 0 }).format(amount),
    pain: x(`p_${region.key}` as XKey, lang),
    pay: x(`pay_${region.key}` as XKey, lang),
  };
}

/** The three closing steps for one buyer: the icebreaker, need-finding questions, then a low-friction close. */
export function closingSteps(opener: string, detail: ReturnType<typeof regionDetail>, lang: Language): string[] {
  const fill = (text: string) => text.replace('{city}', detail.city).replace('{budget}', detail.budget).replace('{pay}', detail.pay);
  return [opener, fill(x('step2Text', lang)), fill(x('step3Text', lang))];
}
