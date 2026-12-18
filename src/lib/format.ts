import { formatSI, formatUnit } from './engineering';
import { absRat, formatFixed, fromDecimalString, sign, type Rational } from './rational';

/** Affichage français : virgule décimale. */
export function displaySI(a: Rational, unit: string, significant = 8): string {
  return formatSI(a, unit, significant).replace('.', ',');
}

export function displayUnit(a: Rational, unit: string, significant = 8): string {
  return formatUnit(a, unit, significant).replace('.', ',');
}

export function displayFixed(a: Rational, decimals = 2): string {
  return formatFixed(a, decimals).replace('.', ',');
}

export function displayNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(decimals).replace('.', ',');
}

/** Affichage SI d'une valeur approchante (résultats de simulation uniquement). */
export function displayNumberSI(value: number, unit: string, significant = 4): string {
  if (!Number.isFinite(value)) return '—';
  const rational = fromDecimalString(value.toPrecision(12));
  if (!rational) return '—';
  return formatSI(rational, unit, significant).replace('.', ',');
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
