import type { Language } from './content';
import zhTW from './i18n/zh-TW.json';
import zhCN from './i18n/zh-CN.json';
import en from './i18n/en.json';
import ja from './i18n/ja.json';
import ko from './i18n/ko.json';

// Wording added after the first release. One JSON file per language, same keys in each.
export type XKey = keyof typeof zhTW;
const tables: Record<string, string>[] = [zhTW, zhCN, en, ja, ko];
export const x = (key: XKey, lang: Language): string => tables[lang]?.[key] || zhTW[key];
