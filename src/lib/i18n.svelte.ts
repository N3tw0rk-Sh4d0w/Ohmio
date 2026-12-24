import { detectLocaleFrom, isLocale, LOCALE_META, type Locale } from './localeMeta';

export * from './localeMeta';

function detectInitialLocale(): Locale {
  let saved: string | null = null;
  let languages: readonly string[] = [];
  if (typeof window !== 'undefined') {
    try {
      saved = localStorage.getItem('ohmio-locale') ?? localStorage.getItem('diviseur-locale');
    } catch {
      // stockage indisponible : détection par le navigateur
    }
  }
  if (typeof navigator !== 'undefined') {
    languages =
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : [];
  }
  return detectLocaleFrom(languages, saved);
}

export const i18nState = $state<{ locale: Locale }>({ locale: detectInitialLocale() });

type TranslationMap = Record<string, string>;
type LoadableLocale = Exclude<Locale, 'fr'>;

const LOADERS: Record<LoadableLocale, () => Promise<{ default: TranslationMap }>> = {
  en: () => import('./locales/en'),
  es: () => import('./locales/es'),
  de: () => import('./locales/de'),
  pt: () => import('./locales/pt'),
  it: () => import('./locales/it'),
  zh: () => import('./locales/zh'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  ru: () => import('./locales/ru'),
  hi: () => import('./locales/hi'),
  fon: () => import('./locales/fon'),
  yo: () => import('./locales/yo'),
  gej: () => import('./locales/gej'),
};

const dictionaries = $state<Partial<Record<Locale, TranslationMap>>>({});
const pendingLoads = new Map<Locale, Promise<boolean>>();
let localeRequest = 0;

async function ensureDictionary(locale: Locale): Promise<boolean> {
  if (locale === 'fr' || dictionaries[locale]) return true;
  const existing = pendingLoads.get(locale);
  if (existing) return existing;
  const load = LOADERS[locale]()
    .then((module) => {
      dictionaries[locale] = module.default;
      return true;
    })
    .catch(() => false)
    .finally(() => {
      pendingLoads.delete(locale);
    });
  pendingLoads.set(locale, load);
  return load;
}

/** Charge le dictionnaire de la langue initiale avant le premier rendu. */
export async function initI18n(): Promise<void> {
  const locale = i18nState.locale;
  const loaded = await ensureDictionary(locale);
  if (!loaded && locale !== 'fr') {
    i18nState.locale = 'fr';
  }
}

/**
 * Traduit un message. En français, la clé sert de texte avec interpolation des
 * paramètres `{nom}`. Dans les autres langues, la traduction est lue dans le
 * dictionnaire chargé (repli sur la clé française si absente).
 */
export function t(message: string, params?: Record<string, string | number>): string {
  const locale = i18nState.locale;
  const template =
    locale === 'fr' ? message : (dictionaries[locale]?.[message] ?? message);
  if (!params) return template;
  let out = template;
  for (const [name, value] of Object.entries(params)) {
    out = out.split(`{${name}}`).join(String(value));
  }
  return out;
}

export async function setLocale(locale: Locale): Promise<boolean> {
  if (!isLocale(locale)) return false;
  const request = ++localeRequest;
  const loaded = await ensureDictionary(locale);
  if (!loaded) return false;
  if (request === localeRequest) {
    i18nState.locale = locale;
  }
  return true;
}

/** Précharge un dictionnaire sans changer la langue active. */
export async function preloadLocale(locale: Locale): Promise<boolean> {
  if (!isLocale(locale)) return false;
  return ensureDictionary(locale);
}

/** Change la langue et renvoie false si le dictionnaire n'a pas pu être chargé. */
export async function toggleLocale(): Promise<boolean> {
  const next: Locale = i18nState.locale === 'fr' ? 'en' : 'fr';
  return setLocale(next);
}

export function localeTag(): string {
  return LOCALE_META[i18nState.locale].intlTag;
}

export function htmlLang(): string {
  return LOCALE_META[i18nState.locale].htmlLang;
}

export function decimalSeparator(): string {
  return LOCALE_META[i18nState.locale].decimal;
}

export function csvDelimiter(): string {
  return LOCALE_META[i18nState.locale].csvDelimiter;
}

/** Convertit les points décimaux internes vers le séparateur de la langue active. */
export function localizeDecimal(text: string): string {
  return decimalSeparator() === ',' ? text.replace(/\./g, ',') : text;
}
