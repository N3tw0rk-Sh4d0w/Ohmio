/**
 * Arithmétique rationnelle exacte (BigInt).
 * Toutes les opérations restent sous forme de fractions irréductibles :
 * aucune erreur binaire d'arrondi n'est introduite avant l'affichage.
 */
export interface Rational {
  readonly n: bigint;
  readonly d: bigint;
}

export const ZERO: Rational = { n: 0n, d: 1n };
export const ONE: Rational = { n: 1n, d: 1n };
export const TWO: Rational = { n: 2n, d: 1n };
export const HUNDRED: Rational = { n: 100n, d: 1n };

function absBig(x: bigint): bigint {
  return x < 0n ? -x : x;
}

export function gcd(a: bigint, b: bigint): bigint {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

export function makeRational(n: bigint, d: bigint = 1n): Rational {
  if (d === 0n) throw new RangeError('Division par zéro');
  if (n === 0n) return ZERO;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export function add(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function sub(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mul(a: Rational, b: Rational): Rational {
  return makeRational(a.n * b.n, a.d * b.d);
}

export function div(a: Rational, b: Rational): Rational {
  if (b.n === 0n) throw new RangeError('Division par zéro');
  return makeRational(a.n * b.d, a.d * b.n);
}

export function neg(a: Rational): Rational {
  return { n: -a.n, d: a.d };
}

export function absRat(a: Rational): Rational {
  return a.n < 0n ? { n: -a.n, d: a.d } : a;
}

export function cmp(a: Rational, b: Rational): -1 | 0 | 1 {
  const left = a.n * b.d;
  const right = b.n * a.d;
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function eq(a: Rational, b: Rational): boolean {
  return a.n === b.n && a.d === b.d;
}

export function isZero(a: Rational): boolean {
  return a.n === 0n;
}

export function sign(a: Rational): -1 | 0 | 1 {
  if (a.n < 0n) return -1;
  if (a.n > 0n) return 1;
  return 0;
}

export function toNumber(a: Rational): number {
  return Number(a.n) / Number(a.d);
}

export function minRat(a: Rational, b: Rational): Rational {
  return cmp(a, b) <= 0 ? a : b;
}

export function maxRat(a: Rational, b: Rational): Rational {
  return cmp(a, b) >= 0 ? a : b;
}

/** Multiplie un rationnel par 10^exp (exp entier, borné pour rester sûr). */
export function mulPow10(a: Rational, exp: number): Rational {
  if (!Number.isInteger(exp)) throw new RangeError('Exposant non entier');
  if (Math.abs(exp) > 120) throw new RangeError('Exposant trop grand');
  if (exp === 0) return a;
  if (exp > 0) return makeRational(a.n * 10n ** BigInt(exp), a.d);
  return makeRational(a.n, a.d * 10n ** BigInt(-exp));
}

/**
 * Convertit une chaîne décimale (point ou virgule, notation scientifique)
 * en rationnel exact. Retourne null si la chaîne est invalide.
 */
export function fromDecimalString(raw: string): Rational | null {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().replace(/\s+/g, '').replace(/,/g, '.');
  if (!s || s.length > 80) return null;

  const m = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m) return null;

  const signPart = m[1] === '-' ? -1n : 1n;
  const intPart = m[2] ?? '';
  const fracPart = m[3] ?? m[4] ?? '';
  const digits = intPart + fracPart;
  if (!digits) return null;

  const expRaw = m[5];
  let exp = 0;
  if (expRaw !== undefined) {
    if (expRaw.length > 5) return null;
    exp = Number.parseInt(expRaw, 10);
    if (!Number.isFinite(exp) || Math.abs(exp) > 60) return null;
  }

  let n = BigInt(digits) * signPart;
  const scale = exp - fracPart.length;
  if (Math.abs(scale) > 100) return null;

  if (scale >= 0) {
    n *= 10n ** BigInt(scale);
    return makeRational(n, 1n);
  }
  return makeRational(n, 10n ** BigInt(-scale));
}

/**
 * Arrondit une fraction positive/negative à `decimals` décimales
 * (arrondi demi-supérieur en valeur absolue, symétrique).
 */
export function formatFixed(a: Rational, decimals = 2): string {
  const dec = Math.max(0, Math.min(20, Math.trunc(decimals)));
  const negative = a.n < 0n;
  const n = negative ? -a.n : a.n;
  const d = a.d;
  const factor = 10n ** BigInt(dec);
  const scaled = n * factor;
  let q = scaled / d;
  const rem = scaled % d;
  if (rem * 2n >= d) q += 1n;

  let result: string;
  if (dec === 0) {
    result = q.toString();
  } else {
    const digits = q.toString().padStart(dec + 1, '0');
    result = `${digits.slice(0, digits.length - dec)}.${digits.slice(digits.length - dec)}`;
  }
  return negative && q !== 0n ? `-${result}` : result;
}

/**
 * Formate un rationnel avec `significant` chiffres significatifs
 * (arrondi demi-supérieur), en supprimant les zéros décimaux inutiles.
 * Le calcul du chiffre suivant est exact : pas de conversion flottante.
 */
export function formatSignificant(a: Rational, significant = 8): string {
  const sig = Math.max(1, Math.min(30, Math.trunc(significant)));
  const negative = a.n < 0n;
  const n = negative ? -a.n : a.n;
  if (n === 0n) return '0';
  const d = a.d;

  const lenDiff = n.toString().length - d.toString().length;
  let e: number;
  if (lenDiff >= 0) {
    const pow = 10n ** BigInt(lenDiff);
    e = n >= d * pow ? lenDiff : lenDiff - 1;
  } else {
    const pow = 10n ** BigInt(-lenDiff);
    e = n * pow >= d ? lenDiff : lenDiff - 1;
  }

  const scale = sig - 1 - e;
  let result: string;

  if (scale >= 0) {
    const num = n * 10n ** BigInt(scale);
    let q = num / d;
    const rem = num % d;
    if (rem * 2n >= d) q += 1n;
    const digits = q.toString().padStart(scale + 1, '0');
    if (scale === 0) {
      result = digits;
    } else {
      const intPart = digits.slice(0, digits.length - scale);
      const fracPart = digits.slice(digits.length - scale).replace(/0+$/, '');
      result = fracPart ? `${intPart}.${fracPart}` : intPart;
    }
  } else {
    const den = d * 10n ** BigInt(-scale);
    let q = n / den;
    const rem = n % den;
    if (rem * 2n >= den) q += 1n;
    result = q.toString() + '0'.repeat(-scale);
  }

  return negative ? `-${result}` : result;
}

/** Représentation lisible d'une fraction (pour les titres / infobulles). */
export function fractionToString(a: Rational): string {
  return a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`;
}
