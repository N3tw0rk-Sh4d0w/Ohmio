import {
  add,
  div,
  HUNDRED,
  mul,
  ONE,
  sub,
  toNumber,
  TWO,
  type Rational,
  ZERO,
} from './rational';

export interface DividerParams {
  vcc: Rational;
  r1: Rational;
  r2: Rational;
  /** Résistance de charge en parallèle sur R2. null = à vide (∞). */
  rload: Rational | null;
  /** Tolérances en pourcents (ex. 5 pour ±5 %). */
  tolR1Pct: Rational;
  tolR2Pct: Rational;
  tolVccPct: Rational;
}

export interface DividerResult {
  vcc: Rational;
  r1: Rational;
  r2: Rational;
  rload: Rational | null;
  r2Effective: Rational;
  rth: Rational;
  voutOpen: Rational;
  vout: Rational;
  loadDrop: Rational;
  currentTotal: Rational;
  currentR2: Rational;
  currentLoad: Rational;
  powerR1: Rational;
  powerR2: Rational;
  powerLoad: Rational;
  powerTotal: Rational;
  attenuationDb: number;
  voutMin: Rational;
  voutMax: Rational;
  voutSpan: Rational;
  toleranceHalfPct: Rational;
  toleranceSpanPct: Rational;
  rssHalfPct: number;
  rssContribPct: {
    vcc: number;
    r1: number;
    r2: number;
  };
}

function parallel(a: Rational, b: Rational): Rational {
  return div(mul(a, b), add(a, b));
}

function assertPositive(value: Rational, name: string): void {
  if (value.n <= 0n) throw new RangeError(`${name} doit être strictement positif`);
}

function assertToleranceResistor(value: Rational, name: string): void {
  if (value.n < 0n) throw new RangeError(`${name} doit être positif ou nul`);
  if (value.n >= HUNDRED.n * value.d) {
    throw new RangeError(`${name} doit être inférieur à 100 %`);
  }
}

function assertToleranceVcc(value: Rational, name: string): void {
  if (value.n < 0n) throw new RangeError(`${name} doit être positif ou nul`);
  if (value.n > HUNDRED.n * value.d) {
    throw new RangeError(`${name} doit être inférieur ou égal à 100 %`);
  }
}

/**
 * Calcul complet et exact d'un pont diviseur de tension :
 * - sortie à vide et en charge ;
 * - Thévenin (Vth, Rth) ;
 * - courants et puissances ;
 * - pire cas de tolérance (min/max exacts) et estimation RSS.
 */
export function calculateDivider(params: DividerParams): DividerResult {
  const { vcc, r1, r2, rload, tolR1Pct, tolR2Pct, tolVccPct } = params;

  assertPositive(vcc, 'VCC');
  assertPositive(r1, 'R1');
  assertPositive(r2, 'R2');
  if (rload !== null) assertPositive(rload, 'Rload');
  assertToleranceResistor(tolR1Pct, 'Tolérance R1');
  assertToleranceResistor(tolR2Pct, 'Tolérance R2');
  assertToleranceVcc(tolVccPct, 'Tolérance VCC');

  const r2Effective = rload ? parallel(r2, rload) : r2;
  const rth = parallel(r1, r2);

  const voutOpen = div(mul(vcc, r2), add(r1, r2));
  const vout = div(mul(vcc, r2Effective), add(r1, r2Effective));
  const loadDrop = sub(voutOpen, vout);

  const currentTotal = div(vcc, add(r1, r2Effective));
  const currentR2 = div(vout, r2);
  const currentLoad = rload ? div(vout, rload) : ZERO;

  const powerR1 = mul(mul(currentTotal, currentTotal), r1);
  const powerR2 = mul(mul(currentR2, currentR2), r2);
  const powerLoad = rload ? mul(mul(currentLoad, currentLoad), rload) : ZERO;
  const powerTotal = mul(vcc, currentTotal);

  const attenuationDb = 20 * Math.log10(toNumber(vout) / toNumber(vcc));

  // Pire cas : Vout croît avec VCC et R2, décroît avec R1.
  const t1 = div(tolR1Pct, HUNDRED);
  const t2 = div(tolR2Pct, HUNDRED);
  const tv = div(tolVccPct, HUNDRED);

  const r1Min = mul(r1, sub(ONE, t1));
  const r1Max = mul(r1, add(ONE, t1));
  const r2Min = mul(r2, sub(ONE, t2));
  const r2Max = mul(r2, add(ONE, t2));
  const vccMin = mul(vcc, sub(ONE, tv));
  const vccMax = mul(vcc, add(ONE, tv));

  const r2EffMin = rload ? parallel(r2Min, rload) : r2Min;
  const r2EffMax = rload ? parallel(r2Max, rload) : r2Max;

  const voutMin = div(mul(vccMin, r2EffMin), add(r1Max, r2EffMin));
  const voutMax = div(mul(vccMax, r2EffMax), add(r1Min, r2EffMax));
  const voutSpan = sub(voutMax, voutMin);

  const toleranceHalfPct = div(mul(voutSpan, HUNDRED), mul(TWO, vout));
  const toleranceSpanPct = div(mul(voutSpan, HUNDRED), vout);

  // Sensibilités relatives : dVout/Vout = +s·dR2/R2 − s·dR1/R1 (+ dVCC/VCC),
  // avec s = R1/(R1+R2eff) et un facteur de charge Rload/(R2+Rload) sur R2.
  const sRatio = div(r1, add(r1, r2Effective));
  const loadFactor = rload ? div(rload, add(r2, rload)) : ONE;
  const contribVcc = toNumber(tolVccPct);
  const contribR1 = toNumber(mul(sRatio, tolR1Pct));
  const contribR2 = toNumber(mul(mul(sRatio, loadFactor), tolR2Pct));
  const rssHalfPct = Math.sqrt(
    contribVcc * contribVcc + contribR1 * contribR1 + contribR2 * contribR2,
  );

  return {
    vcc,
    r1,
    r2,
    rload,
    r2Effective,
    rth,
    voutOpen,
    vout,
    loadDrop,
    currentTotal,
    currentR2,
    currentLoad,
    powerR1,
    powerR2,
    powerLoad,
    powerTotal,
    attenuationDb,
    voutMin,
    voutMax,
    voutSpan,
    toleranceHalfPct,
    toleranceSpanPct,
    rssHalfPct,
    rssContribPct: {
      vcc: contribVcc,
      r1: contribR1,
      r2: contribR2,
    },
  };
}
