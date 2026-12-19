import { toNumber, type Rational } from './rational';

export interface BandColor {
  name: string;
  hex: string;
}

const DIGIT_COLORS: BandColor[] = [
  { name: 'Noir', hex: '#111827' },
  { name: 'Marron', hex: '#7c3f12' },
  { name: 'Rouge', hex: '#dc2626' },
  { name: 'Orange', hex: '#ea6a12' },
  { name: 'Jaune', hex: '#f4c21a' },
  { name: 'Vert', hex: '#25894a' },
  { name: 'Bleu', hex: '#1d5fd1' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Gris', hex: '#7b8794' },
  { name: 'Blanc', hex: '#f8fafc' },
];

const MULTIPLIER_COLORS: Record<number, BandColor> = {
  [-2]: { name: 'Argent (×0,01)', hex: '#c3c8d0' },
  [-1]: { name: 'Or (×0,1)', hex: '#d4a017' },
  0: DIGIT_COLORS[0],
  1: DIGIT_COLORS[1],
  2: DIGIT_COLORS[2],
  3: DIGIT_COLORS[3],
  4: DIGIT_COLORS[4],
  5: DIGIT_COLORS[5],
  6: DIGIT_COLORS[6],
  7: DIGIT_COLORS[7],
  8: DIGIT_COLORS[8],
  9: DIGIT_COLORS[9],
};

const TOLERANCE_STANDARD: Array<{ value: number; color: BandColor }> = [
  { value: 0.1, color: { name: 'Violet', hex: '#7c3aed' } },
  { value: 0.25, color: { name: 'Bleu', hex: '#1d5fd1' } },
  { value: 0.5, color: { name: 'Vert', hex: '#25894a' } },
  { value: 1, color: { name: 'Marron', hex: '#7c3f12' } },
  { value: 2, color: { name: 'Rouge', hex: '#dc2626' } },
  { value: 5, color: { name: 'Or', hex: '#d4a017' } },
  { value: 10, color: { name: 'Argent', hex: '#c3c8d0' } },
  { value: 20, color: { name: 'Aucun anneau', hex: '#e8d8b4' } },
];

export interface ResistorBands {
  bands: BandColor[];
  toleranceBand: BandColor | null;
  toleranceText: string;
  /** Valeur numérique de la tolérance en %, ou null si non spécifiée. */
  tolerancePct: number | null;
  /** Vrai si la tolérance correspond à une valeur normalisée. */
  toleranceStandard: boolean;
  significantDigits: 2 | 3;
  custom: boolean;
}

function closeEnough(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));
}

function toleranceInfo(tolerancePct: Rational | null): {
  band: BandColor | null;
  text: string;
  value: number | null;
  standard: boolean;
} {
  if (!tolerancePct) {
    return { band: null, text: 'Tolérance non spécifiée', value: null, standard: false };
  }
  const value = toNumber(tolerancePct);
  if (!Number.isFinite(value) || value <= 0) {
    return { band: null, text: 'Tolérance non spécifiée', value: null, standard: false };
  }
  const exact = TOLERANCE_STANDARD.find((t) => closeEnough(t.value, value));
  if (exact) {
    return { band: exact.color, text: `± ${exact.value} %`, value: exact.value, standard: true };
  }
  // Tolérance personnalisée : anneau or en repère, valeur exacte affichée à côté.
  return {
    band: { name: 'Or (repère)', hex: '#d4a017' },
    text: `± ${Number(value.toFixed(3))} % (hors standard)`,
    value,
    standard: false,
  };
}

/**
 * Calcule le code couleur 4 ou 5 anneaux d'une résistance à partir de sa valeur exacte.
 * Retourne custom=true si la valeur ne tient pas sur 2 ou 3 chiffres significatifs exacts.
 */
export function resistorBands(value: Rational, tolerancePct: Rational | null): ResistorBands {
  const tolerance = toleranceInfo(tolerancePct);
  const v = toNumber(value);
  if (!Number.isFinite(v) || v <= 0) {
    return {
      bands: [],
      toleranceBand: tolerance.band,
      toleranceText: tolerance.text,
      tolerancePct: tolerance.value,
      toleranceStandard: tolerance.standard,
      significantDigits: 2,
      custom: true,
    };
  }

  let exponent = Math.floor(Math.log10(v));
  let mantissa = v / 10 ** exponent;
  if (mantissa >= 10) {
    mantissa /= 10;
    exponent += 1;
  }
  if (mantissa < 1) {
    mantissa *= 10;
    exponent -= 1;
  }

  const sig2 = Math.round(mantissa * 10);
  if (sig2 <= 99 && closeEnough(mantissa * 10, sig2)) {
    const d1 = Math.floor(sig2 / 10);
    const d2 = sig2 % 10;
    const mult = MULTIPLIER_COLORS[exponent - 1];
    if (mult) {
      return {
        bands: [DIGIT_COLORS[d1], DIGIT_COLORS[d2], mult],
        toleranceBand: tolerance.band,
        toleranceText: tolerance.text,
        tolerancePct: tolerance.value,
        toleranceStandard: tolerance.standard,
significantDigits: 2,
        custom: false,
      };
    }
  }

  const sig3 = Math.round(mantissa * 100);
  if (sig3 >= 100 && sig3 <= 999 && closeEnough(mantissa * 100, sig3)) {
    const d1 = Math.floor(sig3 / 100);
    const d2 = Math.floor((sig3 % 100) / 10);
    const d3 = sig3 % 10;
    const mult = MULTIPLIER_COLORS[exponent - 2];
    if (mult) {
      return {
        bands: [DIGIT_COLORS[d1], DIGIT_COLORS[d2], DIGIT_COLORS[d3], mult],
        toleranceBand: tolerance.band,
        toleranceText: tolerance.text,
        tolerancePct: tolerance.value,
        toleranceStandard: tolerance.standard,
significantDigits: 3,
        custom: false,
      };
    }
  }

  return {
    bands: [],
    toleranceBand: tolerance.band,
    toleranceText: tolerance.text,
    tolerancePct: tolerance.value,
    toleranceStandard: tolerance.standard,
    significantDigits: 2,
    custom: true,
  };
}
