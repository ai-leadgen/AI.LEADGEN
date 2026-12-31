import { industries, MEMBER_LEADS, type Industry, type Language } from './content';
import type { LeadSecret, LeadTeaser } from './leads';
import zhTW from './lead-pool/zh-TW.json';
import zhCN from './lead-pool/zh-CN.json';
import en from './lead-pool/en.json';
import ja from './lead-pool/ja.json';
import ko from './lead-pool/ko.json';

// Sample buyer pool (demo content, not live scraped data). Row i is the same buyer in every language.
type Row = { src: string; t: string; p: string; k: string; s: string };
const pools: Row[][] = [zhTW, zhCN, en, ja, ko];
// Deal the pool round-robin by industry so every access level sees a mix.
const byIndustry = industries.map(ind => zhTW.flatMap((row, i) => row.ind === ind ? [i] : []));
const order = Array.from({ length: Math.max(...byIndustry.map(list => list.length)) }, (_, round) => byIndustry.flatMap(list => list[round] ?? [])).flat();
const row = (lang: Language, i: number) => pools[lang]?.[i] ?? pools[0]?.[i];

/** What every visitor may see: the buyer, their pain point and only the first words of the insight. */
export function teaserLeads(lang: Language): LeadTeaser[] {
  return order.flatMap((i, rank) => {
    const text = row(lang, i);
    if (!text) return [];
    return [{ id: i + 1, ind: (zhTW[i]?.ind ?? 'fin') as Industry, score: 86 + (i * 7) % 13, source: text.src, minutes: 3 + rank * 4, title: text.t, pain: text.p, hint: `${text.k.slice(0, lang === 2 ? 28 : 14)}…` }];
  });
}

/** The full insight and script for the leads a member unlocks: 25 for free members, the whole pool for paying ones. */
export function memberLeads(lang: Language, paid = false): LeadSecret[] {
  return order.slice(0, paid ? order.length : MEMBER_LEADS).flatMap(i => { const text = row(lang, i); return text ? [{ id: i + 1, insight: text.k, opener: text.s }] : []; });
}
