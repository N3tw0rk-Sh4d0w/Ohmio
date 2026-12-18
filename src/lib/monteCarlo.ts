import { toNumber, type Rational } from './rational';

export interface MonteCarloParams {
  vcc: Rational;
  r1: Rational;
  r2: Rational;
  rload: Rational | null;
  tolR1Pct: Rational;
  tolR2Pct: Rational;
  tolVccPct: Rational;
  /** Nombre de tirages (borné entre 100 et 200 000). Défaut : 10 000. */
  samples?: number;
  /** Graine du générateur pseudo-aléatoire (résultats reproductibles). */
  seed?: number;
}

export interface MonteCarloResult {
  samples: number;
  nominal: number;
  mean: number;
  std: number;
  p025: number;
  p975: number;
  /** Pourcentage de tirages à ±1 % de la tension nominale. */
  within1Pct: number;
  /** Pourcentage de tirages à ±2 % de la tension nominale. */
  within2Pct: number;
}

/** PRNG déterministe (mulberry32) : même configuration → mêmes tirages. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Simulation Monte-Carlo de la dispersion d'un pont diviseur.
 * Chaque tolérance est modélisée par une loi uniforme indépendante centrée sur la valeur
 * nominale (R1, R2, VCC). Estimation statistique reproductible : elle ne remplace pas les
 * bornes pire cas exactes.
 */
export function monteCarloDivider(params: MonteCarloParams): MonteCarloResult {
  const samples = Math.max(100, Math.min(200_000, Math.trunc(params.samples ?? 10_000)));
  const rand = mulberry32(params.seed ?? 0x5eed1234);

  const vcc = toNumber(params.vcc);
  const r1 = toNumber(params.r1);
  const r2 = toNumber(params.r2);
  const rload = params.rload ? toNumber(params.rload) : null;
  const tolVcc = toNumber(params.tolVccPct) / 100;
  const tolR1 = toNumber(params.tolR1Pct) / 100;
  const tolR2 = toNumber(params.tolR2Pct) / 100;

  const r2NominalEff = rload !== null ? (r2 * rload) / (r2 + rload) : r2;
  const nominal = (vcc * r2NominalEff) / (r1 + r2NominalEff);

  const values = new Array<number>(samples);
  let sum = 0;

  for (let i = 0; i < samples; i++) {
    const v = vcc * (1 + tolVcc * (2 * rand() - 1));
    const a = r1 * (1 + tolR1 * (2 * rand() - 1));
    const b = r2 * (1 + tolR2 * (2 * rand() - 1));
    const bEff = rload !== null ? (b * rload) / (b + rload) : b;
    const out = (v * bEff) / (a + bEff);
    values[i] = out;
    sum += out;
  }

  const mean = sum / samples;
  let squares = 0;
  let within1 = 0;
  let within2 = 0;
  for (let i = 0; i < samples; i++) {
    const delta = values[i] - mean;
    squares += delta * delta;
    if (nominal > 0) {
      const rel = Math.abs((values[i] - nominal) / nominal);
      if (rel <= 0.01) within1++;
      if (rel <= 0.02) within2++;
    }
  }
  const std = Math.sqrt(squares / samples);

  const sorted = values.slice().sort((a, b) => a - b);
  const quantile = (p: number): number => {
    const idx = (samples - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  };

  return {
    samples,
    nominal,
    mean,
    std,
    p025: quantile(0.025),
    p975: quantile(0.975),
    within1Pct: (within1 / samples) * 100,
    within2Pct: (within2 / samples) * 100,
  };
}
