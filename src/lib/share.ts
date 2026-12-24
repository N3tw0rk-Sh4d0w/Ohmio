import {
  appState,
  showToast,
  type CalcState,
  type SynthState,
  type Tab,
  type ThemePref,
} from './appState.svelte';
import {
  i18nState,
  isLocale,
  setLocale,
  t,
  type Locale,
} from './i18n.svelte';
import { SERIES_NAMES, type SeriesName } from './series';
import type { SynthesisSort } from './synthesis';

const PRECISIONS = [4, 6, 8, 10, 12];

interface SharePayload {
  v: 1;
  tab: Tab;
  theme?: ThemePref;
  locale?: Locale;
  precision: number;
  vcc: string;
  rload: string;
  calc: CalcState;
  synth: SynthState;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const full = padded + '='.repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(full);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildShareUrl(): string {
  const payload: SharePayload = {
    v: 1,
    tab: appState.tab,
    theme: appState.theme,
    locale: i18nState.locale,
    precision: appState.precision,
    vcc: appState.vcc,
    rload: appState.rload,
    calc: { ...appState.calc },
    synth: { ...appState.synth },
  };
  const url = new URL(window.location.href);
  url.hash = `s=${encodeBase64Url(JSON.stringify(payload))}`;
  return url.toString();
}

export async function applyShareFromLocation(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.replace(/^#/, '');
  const match = /(?:^|&)s=([^&]+)/.exec(hash);
  if (!match) return false;

  try {
    const decoded = JSON.parse(decodeBase64Url(match[1])) as Partial<SharePayload>;
    if (!decoded || decoded.v !== 1) return false;
    if (decoded.tab !== 'calc' && decoded.tab !== 'synth') return false;
    if (typeof decoded.vcc !== 'string' || typeof decoded.rload !== 'string') return false;
    if (!decoded.calc || !decoded.synth) return false;

    const calc = decoded.calc;
    const synth = decoded.synth;

    appState.tab = decoded.tab;
    appState.vcc = decoded.vcc;
    appState.rload = decoded.rload;
    if (decoded.theme === 'auto' || decoded.theme === 'light' || decoded.theme === 'dark') {
      appState.theme = decoded.theme;
    }
    if (isLocale(decoded.locale)) {
      await setLocale(decoded.locale);
    }
    if (typeof decoded.precision === 'number' && PRECISIONS.includes(decoded.precision)) {
      appState.precision = decoded.precision;
    }

    if (typeof calc.r1 === 'string') appState.calc.r1 = calc.r1;
    if (typeof calc.r2 === 'string') appState.calc.r2 = calc.r2;
    if (typeof calc.tolR1 === 'string') appState.calc.tolR1 = calc.tolR1;
    if (typeof calc.tolR2 === 'string') appState.calc.tolR2 = calc.tolR2;
    if (typeof calc.tolVcc === 'string') appState.calc.tolVcc = calc.tolVcc;
    if (typeof calc.powerRating === 'string') appState.calc.powerRating = calc.powerRating;

    if (typeof synth.vout === 'string') appState.synth.vout = synth.vout;
    if (SERIES_NAMES.includes(synth.series as SeriesName)) appState.synth.series = synth.series;
    if (typeof synth.rmin === 'string') appState.synth.rmin = synth.rmin;
    if (typeof synth.rmax === 'string') appState.synth.rmax = synth.rmax;
    if (typeof synth.tolR1 === 'string') appState.synth.tolR1 = synth.tolR1;
    if (typeof synth.tolR2 === 'string') appState.synth.tolR2 = synth.tolR2;
    if (typeof synth.tolVcc === 'string') appState.synth.tolVcc = synth.tolVcc;
    if (synth.sortBy === 'nominal' || synth.sortBy === 'worst') {
      appState.synth.sortBy = synth.sortBy as SynthesisSort;
    }
    return true;
  } catch {
    return false;
  }
}

export async function copyShareLink(): Promise<void> {
  const url = buildShareUrl();
  try {
    window.history.replaceState(null, '', url);
  } catch {
    // ignore
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      showToast(t('Lien de partage copié dans le presse-papiers.'));
      return;
    }
  } catch {
    // fallback ci-dessous
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast(ok ? t('Lien de partage copié.') : t('Copie impossible : lien ajouté à la barre d’adresse.'));
  } catch {
    showToast(t('Lien ajouté à la barre d’adresse.'));
  }
}
