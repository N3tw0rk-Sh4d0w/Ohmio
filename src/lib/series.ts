export type SeriesName = 'E6' | 'E12' | 'E24' | 'E48' | 'E96';

export const SERIES_NAMES: SeriesName[] = ['E6', 'E12', 'E24', 'E48', 'E96'];

/**
 * Valeurs normalisées CEI 60063 exprimées en centièmes de mantisse
 * (100 = 1,00 ; 976 = 9,76). Une valeur en Ω vaut mantisse/100 × 10^décade.
 */
const MANTISSAS: Record<SeriesName, number[]> = {
  E6: [100, 150, 220, 330, 470, 680],
  E12: [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820],
  E24: [
    100, 110, 120, 130, 150, 160, 180, 200, 220, 240, 270, 300, 330, 360, 390, 430, 470, 510, 560,
    620, 680, 750, 820, 910,
  ],
  E48: [
    100, 105, 110, 115, 121, 127, 133, 140, 147, 154, 162, 169, 178, 187, 196, 205, 215, 226, 237,
    249, 261, 274, 287, 301, 316, 332, 348, 365, 383, 402, 422, 442, 464, 487, 511, 536, 562, 590,
    619, 649, 681, 715, 750, 787, 825, 866, 909, 953,
  ],
  E96: [
    100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154,
    158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243,
    249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383,
    392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604,
    619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953,
    976,
  ],
};

export interface SeriesValue {
  /** Valeur exacte en millièmes d'ohm (0,001 Ω). */
  milli: bigint;
  /** Valeur approchée en ohms, pour le filtrage numérique rapide. */
  ohms: number;
}

const MIN_MILLI = 100n; // 0,10 Ω
const MAX_MILLI = 10_000_000_000n; // 10 MΩ

const cache = new Map<SeriesName, SeriesValue[]>();

export function getSeriesValues(series: SeriesName): SeriesValue[] {
  const cached = cache.get(series);
  if (cached) return cached;

  const values: SeriesValue[] = [];
  // décade -1 → 10^(-1+1) = 1, décade 7 → 10^8 : exposants toujours positifs
  for (let decade = -1; decade <= 7; decade++) {
    const scale = 10n ** BigInt(decade + 1);
    for (const mantissa of MANTISSAS[series]) {
      const milli = BigInt(mantissa) * scale;
      if (milli < MIN_MILLI || milli > MAX_MILLI) continue;
      values.push({ milli, ohms: Number(milli) / 1000 });
    }
  }
  values.sort((a, b) => (a.milli < b.milli ? -1 : a.milli > b.milli ? 1 : 0));
  cache.set(series, values);
  return values;
}

/**
 * Convertit une valeur en millièmes d'ohm en chaîne décimale exacte
 * ("470000" → "4700", "470" → "0.47", "100" → "0.1").
 */
export function milliToInput(milli: bigint): string {
  const whole = milli / 1000n;
  const frac = (milli % 1000n).toString().padStart(3, '0').replace(/0+$/, '');
  return frac ? `${whole}.${frac}` : whole.toString();
}

export function seriesToleranceHint(series: SeriesName): string {
  if (series === 'E96') return '1 % typique';
  if (series === 'E48') return '2 % typique';
  if (series === 'E24' || series === 'E12') return '5 % typique';
  return '20 % typique';
}
