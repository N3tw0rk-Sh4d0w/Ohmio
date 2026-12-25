import { describe, expect, it } from 'vitest';
import {
  LOCALES,
  LOCALE_META,
  detectLocaleFrom,
  hasSavedLocale,
  isLocale,
  matchLocale,
  type Locale,
} from '../src/lib/localeMeta';
import enDict from '../src/lib/locales/en';
import esDict from '../src/lib/locales/es';
import deDict from '../src/lib/locales/de';
import ptDict from '../src/lib/locales/pt';
import itDict from '../src/lib/locales/it';
import zhDict from '../src/lib/locales/zh';
import jaDict from '../src/lib/locales/ja';
import koDict from '../src/lib/locales/ko';
import ruDict from '../src/lib/locales/ru';
import hiDict from '../src/lib/locales/hi';
import fonDict from '../src/lib/locales/fon';
import yoDict from '../src/lib/locales/yo';
import gejDict from '../src/lib/locales/gej';
import {
  setLocale,
  t,
  localeTag,
  htmlLang,
  decimalSeparator,
  csvDelimiter,
  localizeDecimal,
} from '../src/lib/i18n.svelte';

const DICTIONARIES: Record<Exclude<Locale, 'fr'>, Record<string, string>> = {
  en: enDict,
  es: esDict,
  de: deDict,
  pt: ptDict,
  it: itDict,
  zh: zhDict,
  ja: jaDict,
  ko: koDict,
  ru: ruDict,
  hi: hiDict,
  fon: fonDict,
  yo: yoDict,
  gej: gejDict,
};

const placeholders = (text: string): string[] =>
  (text.match(/\{[a-zA-Z0-9_]+\}/g) ?? []).sort();

describe('i18n — catalogues', () => {
  const keys = Object.keys(enDict);

  it('expose les 14 langues avec leurs métadonnées', () => {
    expect(LOCALES).toEqual([
      'fr', 'en', 'es', 'de', 'pt', 'it', 'zh', 'ja', 'ko', 'ru', 'hi', 'fon', 'yo', 'gej',
    ]);
    for (const locale of LOCALES) {
      expect(isLocale(locale)).toBe(true);
      const meta = LOCALE_META[locale];
      expect(meta.native.length).toBeGreaterThan(0);
      expect(meta.short).toMatch(/^[A-Z]{2}$/);
      expect(meta.htmlLang.startsWith(locale)).toBe(true);
      expect(() => new Intl.DateTimeFormat(meta.intlTag)).not.toThrow();
      expect(meta.csvDelimiter).toBe(meta.decimal === ',' ? ';' : ',');
    }
    expect(Object.keys(LOCALE_META).sort()).toEqual([...LOCALES].sort());
    expect(isLocale('xx')).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it('contient toutes les clés françaises dans chaque traduction', () => {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      const missing = keys.filter((key) => !(key in dictionary));
      const extra = Object.keys(dictionary).filter((key) => !(key in enDict));
      expect(missing, `${locale} : clés manquantes`).toEqual([]);
      expect(extra, `${locale} : clés en trop`).toEqual([]);
    }
  });

  it('préserve les placeholders, espaces et valeurs non vides', () => {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      for (const key of keys) {
        const source = enDict[key];
        const value = dictionary[key];
        expect(typeof value, `${locale} : ${key}`).toBe('string');
        expect(value.trim().length, `${locale} : ${key}`).toBeGreaterThan(0);
        expect(value, `${locale} : ${key}`).not.toMatch(/[\r\n]|QZXP\d+ZXQ/);
        expect(placeholders(value), `${locale} : placeholders de « ${key} »`).toEqual(
          placeholders(source),
        );
        expect(/^\s*/.exec(value)?.[0], `${locale} : espace initial de « ${key} »`).toBe(
          /^\s*/.exec(source)?.[0],
        );
        expect(/\s*$/.exec(value)?.[0], `${locale} : espace final de « ${key} »`).toBe(
          /\s*$/.exec(source)?.[0],
        );
      }
    }
  });

  it('traduit le libellé « Série normalisée (norme CEI 60063) » dans toutes les langues', () => {
    const label = 'Série normalisée (norme CEI 60063)';
    expect(enDict[label]).toBe('Standard series (IEC 60063)');
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary[label], locale).toBeTruthy();
      expect(dictionary[label], locale).not.toBe(label);
    }
  });

  it('fournit le message d’erreur de chargement de langue dans toutes les langues', () => {
    const key = 'Impossible de charger cette langue.';
    expect(enDict[key]).toBe('Unable to load this language.');
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      expect(dictionary[key], locale).toBeTruthy();
    }
  });
});

describe('i18n — détection de la langue', () => {
  it('associe les balises navigateur aux langues prises en charge', () => {
    expect(matchLocale('fr')).toBe('fr');
    expect(matchLocale('fr-CA')).toBe('fr');
    expect(matchLocale('en-GB')).toBe('en');
    expect(matchLocale('es-MX')).toBe('es');
    expect(matchLocale('de-AT')).toBe('de');
    expect(matchLocale('pt')).toBe('pt');
    expect(matchLocale('pt_BR')).toBe('pt');
    expect(matchLocale('it-CH')).toBe('it');
    expect(matchLocale('zh-Hans-CN')).toBe('zh');
    expect(matchLocale('zh-TW')).toBe('zh');
    expect(matchLocale('ja-JP')).toBe('ja');
    expect(matchLocale('ko-KR')).toBe('ko');
    expect(matchLocale('ru-RU')).toBe('ru');
    expect(matchLocale('hi-IN')).toBe('hi');
    expect(matchLocale('fon')).toBe('fon');
    expect(matchLocale('fon-BJ')).toBe('fon');
    expect(matchLocale('yo-NG')).toBe('yo');
    expect(matchLocale('gej-TG')).toBe('gej');
    expect(matchLocale('nl-NL')).toBeNull();
    expect(matchLocale('')).toBeNull();
    expect(matchLocale(undefined)).toBeNull();
  });

  it('priorise le choix mémorisé et utilise l’anglais par défaut', () => {
    expect(detectLocaleFrom(['fr-FR'], 'de')).toBe('de');
    expect(detectLocaleFrom(['nl-NL', 'es-MX', 'en-US'], null)).toBe('en');
    expect(detectLocaleFrom(['ja-JP'], 'xx')).toBe('en');
    expect(detectLocaleFrom(['ar-SA', 'pt-BR'], undefined)).toBe('en');
    expect(detectLocaleFrom([], null)).toBe('en');
    expect(detectLocaleFrom(undefined, 'zh')).toBe('zh');
  });

  it('détecte une langue déjà enregistrée pour ne pas la redemander', () => {
    expect(hasSavedLocale('fr')).toBe(true);
    expect(hasSavedLocale('en')).toBe(true);
    expect(hasSavedLocale('gej')).toBe(true);
    expect(hasSavedLocale(null)).toBe(false);
    expect(hasSavedLocale(undefined)).toBe(false);
    expect(hasSavedLocale('xx')).toBe(false);
    expect(hasSavedLocale('')).toBe(false);
  });
});

describe('i18n — chargement et formats', () => {
  it('charge le dictionnaire de la locale initiale et traduit', async () => {
    const ok = await setLocale('en');
    expect(ok).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('Find R1 / R2');
  });

  it('setLocale charge une autre langue et applique les formats', async () => {
    expect(await setLocale('fr')).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('Trouver R1 / R2');
    expect(htmlLang()).toBe('fr');
    expect(localeTag()).toBe('fr-FR');
    expect(decimalSeparator()).toBe(',');
    expect(csvDelimiter()).toBe(';');
    expect(localizeDecimal('3.30508')).toBe('3,30508');
    expect(await setLocale('zh')).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('查找 R1 / R2');
    expect(htmlLang()).toBe('zh-CN');
    expect(decimalSeparator()).toBe('.');
    expect(csvDelimiter()).toBe(',');
    expect(localizeDecimal('3.30508')).toBe('3.30508');
    expect(await setLocale('en')).toBe(true);
  });

  it('charge les langues fon, yoruba et mina avec leurs formats', async () => {
    expect(await setLocale('yo')).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('Wá R1 / R2');
    expect(htmlLang()).toBe('yo');
    expect(decimalSeparator()).toBe('.');
    expect(csvDelimiter()).toBe(',');
    expect(localizeDecimal('3.30508')).toBe('3.30508');
    expect(await setLocale('fon')).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('Kpɔ R1 / R2');
    expect(htmlLang()).toBe('fon');
    expect(decimalSeparator()).toBe(',');
    expect(csvDelimiter()).toBe(';');
    expect(localizeDecimal('3.30508')).toBe('3,30508');
    expect(await setLocale('gej')).toBe(true);
    expect(t('Trouver R1 / R2')).toBe('Di R1 / R2');
    expect(htmlLang()).toBe('gej');
    expect(decimalSeparator()).toBe(',');
    expect(csvDelimiter()).toBe(';');
    expect(localizeDecimal('3.30508')).toBe('3,30508');
    expect(await setLocale('en')).toBe(true);
  });

  it('rejette une locale inconnue', async () => {
    expect(await setLocale('xx' as never)).toBe(false);
  });
});
