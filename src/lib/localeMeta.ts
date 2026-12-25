export type Locale = 'fr' | 'en' | 'es' | 'de' | 'pt' | 'it' | 'zh' | 'ja' | 'ko' | 'ru' | 'hi' | 'fon' | 'yo' | 'gej';

export interface LocaleMeta {
  /** Nom natif affiché dans le sélecteur de langue. */
  native: string;
  /** Code court affiché sur le bouton de la barre supérieure. */
  short: string;
  /** Balise BCP 47 pour Intl (dates, nombres). */
  intlTag: string;
  /** Valeur de l'attribut lang sur <html>. */
  htmlLang: string;
  /** Séparateur décimal affiché. */
  decimal: '.' | ',';
  /** Séparateur des colonnes CSV compatible avec les tableurs locaux. */
  csvDelimiter: ',' | ';';
}

export const LOCALES: Locale[] = ['fr', 'en', 'es', 'de', 'pt', 'it', 'zh', 'ja', 'ko', 'ru', 'hi', 'fon', 'yo', 'gej'];

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  fr: {
    native: 'Français',
    short: 'FR',
    intlTag: 'fr-FR',
    htmlLang: 'fr',
    decimal: ',',
    csvDelimiter: ';',
  },
  en: {
    native: 'English',
    short: 'EN',
    intlTag: 'en-US',
    htmlLang: 'en',
    decimal: '.',
    csvDelimiter: ',',
  },
  es: {
    native: 'Español',
    short: 'ES',
    intlTag: 'es-ES',
    htmlLang: 'es',
    decimal: ',',
    csvDelimiter: ';',
  },
  de: {
    native: 'Deutsch',
    short: 'DE',
    intlTag: 'de-DE',
    htmlLang: 'de',
    decimal: ',',
    csvDelimiter: ';',
  },
  pt: {
    native: 'Português (Brasil)',
    short: 'PT',
    intlTag: 'pt-BR',
    htmlLang: 'pt-BR',
    decimal: ',',
    csvDelimiter: ';',
  },
  it: {
    native: 'Italiano',
    short: 'IT',
    intlTag: 'it-IT',
    htmlLang: 'it',
    decimal: ',',
    csvDelimiter: ';',
  },
  zh: {
    native: '简体中文',
    short: 'ZH',
    intlTag: 'zh-CN',
    htmlLang: 'zh-CN',
    decimal: '.',
    csvDelimiter: ',',
  },
  ja: {
    native: '日本語',
    short: 'JA',
    intlTag: 'ja-JP',
    htmlLang: 'ja',
    decimal: '.',
    csvDelimiter: ',',
  },
  ko: {
    native: '한국어',
    short: 'KO',
    intlTag: 'ko-KR',
    htmlLang: 'ko',
    decimal: '.',
    csvDelimiter: ',',
  },
  ru: {
    native: 'Русский',
    short: 'RU',
    intlTag: 'ru-RU',
    htmlLang: 'ru',
    decimal: ',',
    csvDelimiter: ';',
  },
  hi: {
    native: 'हिन्दी',
    short: 'HI',
    intlTag: 'hi-IN',
    htmlLang: 'hi',
    decimal: '.',
    csvDelimiter: ',',
  },
  fon: {
    native: 'Fɔngbè',
    short: 'FO',
    intlTag: 'fon-BJ',
    htmlLang: 'fon',
    decimal: ',',
    csvDelimiter: ';',
  },
  yo: {
    native: 'Yorùbá',
    short: 'YO',
    intlTag: 'yo-NG',
    htmlLang: 'yo',
    decimal: '.',
    csvDelimiter: ',',
  },
  gej: {
    native: 'Mina',
    short: 'MI',
    intlTag: 'gej-TG',
    htmlLang: 'gej',
    decimal: ',',
    csvDelimiter: ';',
  },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as string[]).includes(value);
}

/** Indique si une langue a déjà été enregistrée sur cet appareil. */
export function hasSavedLocale(saved: string | null | undefined): boolean {
  return isLocale(saved);
}

/**
 * Associe une balise de navigateur (ex. « pt-BR », « zh-Hans-CN ») à une langue
 * prise en charge. Renvoie null si aucune correspondance.
 */
export function matchLocale(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const normalized = tag.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return null;
  if (normalized === 'pt' || normalized.startsWith('pt-')) return 'pt';
  if (normalized === 'zh' || normalized.startsWith('zh-')) return 'zh';
  const base = normalized.split('-')[0];
  return isLocale(base) ? base : null;
}

/**
 * Choisit la langue initiale : préférence mémorisée valide, sinon anglais.
 * L'anglais est la langue de base ; le choix se fait sur la page d'accueil.
 */
export function detectLocaleFrom(
  _languages: readonly string[] | undefined,
  saved?: string | null,
): Locale {
  if (isLocale(saved)) return saved;
  return 'en';
}
