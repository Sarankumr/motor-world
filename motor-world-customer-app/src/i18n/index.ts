import en from "./en.json";
import ta from "./ta.json";
import hi from "./hi.json";

export const RESOURCES = { en, ta, hi } as const;
export type SupportedLang = keyof typeof RESOURCES;

export function t(lang: SupportedLang, key: keyof typeof en): string {
  return RESOURCES[lang]?.[key] || RESOURCES.en[key] || String(key);
}
