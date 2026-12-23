/**
 * Language helpers for the EGX guide (/learn/egx/<lang>/...).
 *
 * The guide is the only bilingual part of the site, so it keeps its own small i18n layer
 * instead of switching on Astro's site-wide i18n routing.
 * Every dictionary is typed as Record<Lang, ...>: a missing translation fails `astro check`.
 */

export const langs = ['en', 'ar'] as const;
export type Lang = (typeof langs)[number];

export const defaultLang: Lang = 'en';

export interface LangMeta {
  /** Text direction for <html dir>. */
  dir: 'ltr' | 'rtl';
  /** BCP 47 tag for <html lang> and Open Graph. */
  tag: string;
  /**
   * Locale used for numbers. Arabic uses Western digits (0-9) because that is what
   * Egyptian broker apps and the EGX ticker show. Change to 'ar-EG' for Arabic-Indic digits (٠-٩).
   */
  numberLocale: string;
  /** Name of the language, written in that language. */
  name: string;
}

export const langMeta: Record<Lang, LangMeta> = {
  en: { dir: 'ltr', tag: 'en', numberLocale: 'en-US', name: 'English' },
  ar: { dir: 'rtl', tag: 'ar-EG', numberLocale: 'ar-EG-u-nu-latn', name: 'العربية' },
};

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (langs as readonly string[]).includes(value);
}

/** Root of the guide, without the site's base path. */
export const GUIDE_ROOT = '/learn/egx';

/** The language of a guide page, read from its URL (/learn/egx/ar/... -> 'ar'). */
export function langFromPath(pathname: string): Lang {
  const parts = pathname.split('/').filter(Boolean);
  const i = parts.indexOf('egx');
  const candidate = i >= 0 ? parts[i + 1] : undefined;
  return isLang(candidate) ? candidate : defaultLang;
}

/** Path of a guide page (no base path; pass it through utils/url()). */
export function guidePath(lang: Lang, slug?: string): string {
  return slug ? `${GUIDE_ROOT}/${lang}/${slug}` : `${GUIDE_ROOT}/${lang}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'ar' : 'en';
}

/** Pick the entry for a language from a bilingual dictionary. */
export function pick<T>(dict: Record<Lang, T>, lang: Lang): T {
  return dict[lang];
}

export function formatNumber(lang: Lang, value: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat(langMeta[lang].numberLocale, options).format(value);
}

/** "EGP 1,000" in English, "1,000 جنيه" in Arabic. Prices with decimals keep them all: "EGP 0.80". */
export function formatEGP(lang: Lang, value: number, fractionDigits = 0): string {
  const n = formatNumber(lang, value, { maximumFractionDigits: fractionDigits, minimumFractionDigits: fractionDigits });
  return lang === 'ar' ? `${n} جنيه` : `EGP ${n}`;
}

/** "12.5%". Pass signed = true for "+12.5%" / "−3.0%". */
export function formatPercent(lang: Lang, value: number, digits = 1, signed = false): string {
  const n = formatNumber(lang, Math.abs(value), { maximumFractionDigits: digits, minimumFractionDigits: digits });
  const sign = signed ? (value > 0 ? '+' : value < 0 ? '−' : '') : value < 0 ? '−' : '';
  return `${sign}${n}%`;
}

export type Unit = 'egp' | 'price' | 'percent' | 'years' | 'number';

/** A value with its unit, in the page's language: "EGP 500", "15%", "20 years" / "20 سنة". */
export function formatUnit(lang: Lang, value: number, unit: Unit): string {
  if (unit === 'egp') return formatEGP(lang, value);
  if (unit === 'price') return formatEGP(lang, value, 2);
  const n = formatNumber(lang, value, { maximumFractionDigits: 1 });
  if (unit === 'percent') return `${n}%`;
  if (unit === 'number') return n;
  if (lang === 'en') return `${n} ${value === 1 ? 'year' : 'years'}`;
  if (value === 1) return 'سنة';
  if (value === 2) return 'سنتين';
  return `${n} ${value >= 3 && value <= 10 ? 'سنين' : 'سنة'}`;
}
