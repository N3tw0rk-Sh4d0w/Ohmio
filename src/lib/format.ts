import { formatSI, formatUnit } from './engineering';
import { localizeDecimal } from './i18n.svelte';
import { absRat, formatFixed, fromDecimalString, sign, type Rational } from './rational';

/** Affichage localisé : virgule décimale en français, point en anglais. */
export function displaySI(a: Rational, unit: string, significant = 8): string {
  return localizeDecimal(formatSI(a, unit, significant));
}

export function displayUnit(a: Rational, unit: string, significant = 8): string {
  return localizeDecimal(formatUnit(a, unit, significant));
}

export function displayFixed(a: Rational, decimals = 2): string {
  return localizeDecimal(formatFixed(a, decimals));
}

export function displayNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return localizeDecimal(value.toFixed(decimals));
}

/** Affichage SI d'une valeur approchante (résultats de simulation uniquement). */
export function displayNumberSI(value: number, unit: string, significant = 4): string {
  if (!Number.isFinite(value)) return '—';
  const rational = fromDecimalString(value.toPrecision(12));
  if (!rational) return '—';
  return localizeDecimal(formatSI(rational, unit, significant));
}

export function signedPrefix(a: Rational): string {
  const s = sign(a);
  if (s > 0) return '+';
  if (s < 0) return '−';
  return '';
}

export function displaySignedSI(a: Rational, unit: string, significant = 6): string {
  const s = sign(a);
  if (s === 0) return displaySI(a, unit, significant);
  return `${s > 0 ? '+' : '−'}${displaySI(absRat(a), unit, significant)}`;
}

export function displaySignedFixed(a: Rational, decimals = 2): string {
  const s = sign(a);
  if (s === 0) return displayFixed(a, decimals);
  return `${s > 0 ? '+' : '−'}${displayFixed(absRat(a), decimals)}`;
}
