import {
  absRat,
  cmp,
  div,
  formatSignificant,
  fromDecimalString,
  makeRational,
  mul,
  mulPow10,
  type Rational,
} from './rational';

const MULTIPLIERS: Record<string, number> = {
  p: -12,
  n: -9,
  u: -6,
  'µ': -6,
  'μ': -6,
  m: -3,
  R: 0,
  r: 0,
  k: 3,
  K: 3,
  M: 6,
  G: 9,
  T: 12,
};

const SHORTHAND_SUFFIX = '[pnuµmrkKMGRTr]';

/**
 * Analyse une saisie d'ingénieur et renvoie un rationnel exact.
 * Exemples : "5", "3,3", "4k7", "1M2", "4R7", "10kΩ", "2.2M", "470u", "5V", "1e3".
 */
export function parseEngineering(raw: string): Rational | null {
  if (typeof raw !== 'string') return null;
  let s = raw.trim().replace(/[\s\u00a0\u202f]+/g, '').replace(/,/g, '.');
  if (!s || s.length > 64) return null;

  // Unités finales facultatives (ohm, ohms, Ω, V)
  s = s.replace(/(ohms?|Ω|ω)$/i, '');
  s = s.replace(/[Vv]$/, '');
  if (!s) return null;

  // Notation shorthand : 4k7, 1M02, 4R7, 0m47…
  const shorthand = new RegExp(`^([+-]?)(\\d+)(${SHORTHAND_SUFFIX})(\\d+)$`).exec(s);
  if (shorthand) {
    const [, signPart, intPart, suffix, fracPart] = shorthand;
    if ((intPart + fracPart).length > 30) return null;
    const base = fromDecimalString(`${signPart}${intPart}.${fracPart}`);
    if (!base) return null;
    return mulPow10(base, MULTIPLIERS[suffix]);
  }

  // Notation R47 = 0,47 Ω
  const leadingR = /^([+-]?)R(\d+)$/.exec(s);
  if (leadingR) {
    const [, signPart, digits] = leadingR;
    if (digits.length > 30) return null;
    return fromDecimalString(`${signPart}0.${digits}`);
  }

  // Suffixe multiplicateur final : 4.7k, 10M, 10R, 470u…
  const suffixMatch = new RegExp(`^(\\d+(?:\\.\\d*)?|\\.\\d+)([pnuµmrkKMGRTr])$`).exec(s);
  if (suffixMatch) {
    const base = fromDecimalString(suffixMatch[1]);
    if (!base) return null;
    return mulPow10(base, MULTIPLIERS[suffixMatch[2]]);
  }

  // Nombre décimal ou scientifique simple
  return fromDecimalString(s);
}

/** Analyse un pourcentage : "5", "5%", "0,1 %"… */
export function parsePercent(raw: string): Rational | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[\s\u00a0\u202f]+/g, '').replace(/%$/, '');
  if (!cleaned) return null;
  return parseEngineering(cleaned);
}

export interface SIPrefix {
  exp: number;
  symbol: string;
}

const SI_PREFIXES: SIPrefix[] = [
  { exp: 12, symbol: 'T' },
  { exp: 9, symbol: 'G' },
  { exp: 6, symbol: 'M' },
  { exp: 3, symbol: 'k' },
  { exp: 0, symbol: '' },
  { exp: -3, symbol: 'm' },
  { exp: -6, symbol: 'µ' },
  { exp: -9, symbol: 'n' },
  { exp: -12, symbol: 'p' },
];

const THRESHOLDS: Array<{ exp: number; threshold: Rational }> = SI_PREFIXES.map((p) => ({
  exp: p.exp,
  threshold:
    p.exp >= 0
      ? makeRational(10n ** BigInt(p.exp), 1n)
      : makeRational(1n, 10n ** BigInt(-p.exp)),
}));

/**
 * Formate une valeur avec le préfixe SI le plus adapté :
 * 4700 Ω → "4.7 kΩ", 0.0025 V → "2.5 mV", 0.000333 A → "333 µA".
 */
export function formatSI(a: Rational, unit: string, significant = 6): string {
  if (a.n === 0n) return unit ? `0 ${unit}` : '0';
  const abs = absRat(a);

  let chosen: SIPrefix | null = null;
  for (let i = 0; i < SI_PREFIXES.length; i++) {
    if (cmp(abs, THRESHOLDS[i].threshold) >= 0) {
      chosen = SI_PREFIXES[i];
      break;
    }
  }
  if (!chosen) chosen = SI_PREFIXES[SI_PREFIXES.length - 1];

  const scaled = mulPow10(a, -chosen.exp);
  const body = `${formatSignificant(scaled, significant)} ${chosen.symbol}${unit}`;
  return unit ? body : body.trimEnd();
}

/** Variante sans préfixe forcé : garde l'unité demandée. */
export function formatUnit(a: Rational, unit: string, significant = 8): string {
  const num = formatSignificant(a, significant);
  return unit ? `${num} ${unit}` : num;
}

export function percentOf(value: Rational, total: Rational): Rational {
  return mul(div(value, total), makeRational(100n, 1n));
}
