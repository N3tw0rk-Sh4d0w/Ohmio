import { calculateDivider, type DividerResult } from './divider';
import {
  absRat,
  add,
  cmp,
  div,
  gcd,
  HUNDRED,
  makeRational,
  maxRat,
  mul,
  ONE,
  sub,
  toNumber,
  type Rational,
} from './rational';
import { milliToInput, getSeriesValues, type SeriesName, type SeriesValue } from './series';

export type SynthesisSort = 'nominal' | 'worst';

export interface SynthesisParams {
  vcc: Rational;
  voutTarget: Rational;
  series: SeriesName;
  rload: Rational | null;
  minTotalR: Rational | null;
  maxTotalR: Rational | null;
  tolR1Pct: Rational;
  tolR2Pct: Rational;
  tolVccPct: Rational;
  sortBy?: SynthesisSort;
  limit?: number;
}

export interface SynthesisCandidate {
  r1: Rational;
  r2: Rational;
  r1Input: string;
  r2Input: string;
  totalR: Rational;
  vout: Rational;
  voutOpen: Rational;
  errorVolts: Rational;
  errorPct: Rational;
  absErrorPct: Rational;
  currentTotal: Rational;
  powerTotal: Rational;
  voutMin: Rational;
  voutMax: Rational;
  tolHalfPct: Rational;
  rssHalfPct: number;
  /** Écart maximal absolu par rapport à la cible, en % de la cible (pire cas). */
  worstCaseErrorPct: Rational;
  /** Écart maximal absolu par rapport à la cible, en volts (pire cas). */
  worstCaseErrorVolts: Rational;
  /** Vrai si la cible est contenue dans la plage pire cas [VoutMin, VoutMax]. */
  targetInRange: boolean;
  divider: DividerResult;
}

export type SynthesisOutcome =
  | { ok: true; results: SynthesisCandidate[]; evaluated: number }
  | { ok: false; error: string };

interface ShortCandidate {
  i: number;
  j: number;
  score: number;
  key?: number;
  distance: number;
  total: number;
}

function parallel(a: Rational, b: Rational): Rational {
  return div(mul(a, b), add(a, b));
}

function insertionIndex(list: ShortCandidate[], score: number): number {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (list[mid].score <= score) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Recherche les meilleures paires R1/R2 dans une série normalisée (E6…E96).
 * - classement par erreur nominale ou par écart pire cas (tolérances R1, R2, VCC séparées) ;
 * - résultats avec plage pire cas, RSS, courants et puissances exacts.
 */
export function synthesize(params: SynthesisParams): SynthesisOutcome {
  const {
    vcc,
    voutTarget,
    series,
    rload,
    minTotalR,
    maxTotalR,
    tolR1Pct,
    tolR2Pct,
    tolVccPct,
    sortBy = 'nominal',
    limit = 12,
  } = params;

  if (vcc.n <= 0n) return { ok: false, error: 'VCC doit être strictement positif.' };
  if (voutTarget.n <= 0n) return { ok: false, error: 'La tension cible doit être strictement positive.' };
  if (cmp(voutTarget, vcc) >= 0) {
    return { ok: false, error: 'La tension cible doit être strictement inférieure à VCC.' };
  }
  if (rload !== null && rload.n <= 0n) {
    return { ok: false, error: 'La résistance de charge doit être strictement positive.' };
  }
  if (minTotalR !== null && minTotalR.n <= 0n) {
    return { ok: false, error: "La borne minimale d'impédance doit être strictement positive." };
  }
  if (maxTotalR !== null && maxTotalR.n <= 0n) {
    return { ok: false, error: "La borne maximale d'impédance doit être strictement positive." };
  }
  if (minTotalR !== null && maxTotalR !== null && cmp(minTotalR, maxTotalR) > 0) {
    return { ok: false, error: "La borne minimale d'impédance dépasse la borne maximale." };
  }
  if (tolR1Pct.n < 0n || tolR1Pct.n >= HUNDRED.n * tolR1Pct.d) {
    return { ok: false, error: 'La tolérance R1 doit être comprise entre 0 et 100 % (exclu).' };
  }
  if (tolR2Pct.n < 0n || tolR2Pct.n >= HUNDRED.n * tolR2Pct.d) {
    return { ok: false, error: 'La tolérance R2 doit être comprise entre 0 et 100 % (exclu).' };
  }
  if (tolVccPct.n < 0n || tolVccPct.n > HUNDRED.n * tolVccPct.d) {
    return { ok: false, error: 'La tolérance VCC doit être comprise entre 0 et 100 %.' };
  }

  const values: SeriesValue[] = getSeriesValues(series);
  if (values.length === 0) return { ok: false, error: 'Série normalisée vide.' };

  const vccNum = toNumber(vcc);
  const targetNum = toNumber(voutTarget);
  const rloadNum = rload ? toNumber(rload) : null;
  const minFilter = minTotalR !== null ? toNumber(minTotalR) - 1e-9 : 0;
  const maxFilter = maxTotalR !== null ? toNumber(maxTotalR) + 1e-9 : Infinity;

  // Impédance "pratique" visée pour départager les paires proportionnelles.
  let minBound = minTotalR !== null ? toNumber(minTotalR) : 0;
  let maxBound = maxTotalR !== null ? toNumber(maxTotalR) : Infinity;
  let preferred = 10_000;
  if (Number.isFinite(minBound) && Number.isFinite(maxBound) && minBound > 0 && maxBound > 0) {
    preferred = Math.sqrt(minBound * maxBound);
  } else if (Number.isFinite(minBound) && minBound > 0) {
    preferred = Math.max(10_000, minBound * Math.sqrt(10));
  } else if (Number.isFinite(maxBound) && maxBound > 0) {
    preferred = Math.min(10_000, maxBound / Math.sqrt(10));
  }
  const logPreferred = Math.log10(preferred);

  // Facteurs de tolérance précalculés (exacts)
  const t1Minus = sub(ONE, div(tolR1Pct, HUNDRED));
  const t1Plus = add(ONE, div(tolR1Pct, HUNDRED));
  const t2Minus = sub(ONE, div(tolR2Pct, HUNDRED));
  const t2Plus = add(ONE, div(tolR2Pct, HUNDRED));
  const tvMinus = sub(ONE, div(tolVccPct, HUNDRED));
  const tvPlus = add(ONE, div(tolVccPct, HUNDRED));

  const dedupeRatio = rload === null;
  const shortlist: ShortCandidate[] = [];
  const byKey = new Map<number, ShortCandidate>();
  const TOP_K = dedupeRatio ? 500 : 900;
  const n = values.length;

  for (let i = 0; i < n; i++) {
    const r1 = values[i];
    // Les valeurs sont triées : si même avec la plus petite R2 on dépasse le max,
    // les i suivants seront encore plus grands.
    if (maxTotalR !== null && r1.ohms + values[0].ohms > maxFilter) break;

    for (let j = 0; j < n; j++) {
      const r2 = values[j];
      const total = r1.ohms + r2.ohms;
      if (total < minFilter || total > maxFilter) continue;

      let r2eff = r2.ohms;
      if (rloadNum !== null) {
        r2eff = (r2.ohms * rloadNum) / (r2.ohms + rloadNum);
      }
      const vout = (vccNum * r2eff) / (r1.ohms + r2eff);
      const score = Math.abs((vout - targetNum) / targetNum);

      if (shortlist.length >= TOP_K && score > shortlist[shortlist.length - 1].score + 1e-15) {
        continue;
      }

      const distance = Math.abs(Math.log10(total) - logPreferred);

      if (dedupeRatio) {
        const key = r1.ohms / r2.ohms;
        const existing = byKey.get(key);
        if (existing) {
          if (
            distance < existing.distance - 1e-12 ||
            (Math.abs(distance - existing.distance) <= 1e-12 && total < existing.total)
          ) {
            existing.i = i;
            existing.j = j;
            existing.distance = distance;
            existing.total = total;
          }
          continue;
        }

        const entry: ShortCandidate = { i, j, score, key, distance, total };
        const idx = insertionIndex(shortlist, score);
        shortlist.splice(idx, 0, entry);
        byKey.set(key, entry);
        if (shortlist.length > TOP_K) {
          const removed = shortlist.pop();
          if (removed && removed.key !== undefined) byKey.delete(removed.key);
        }
      } else {
        const entry: ShortCandidate = { i, j, score, distance, total };
        const idx = insertionIndex(shortlist, score);
        shortlist.splice(idx, 0, entry);
        if (shortlist.length > TOP_K) shortlist.pop();
      }
    }
  }

  interface ExactCandidate {
    r1Milli: bigint;
    r2Milli: bigint;
    r1: Rational;
    r2: Rational;
    totalR: Rational;
    vout: Rational;
    errorPct: Rational;
    absErrorPct: Rational;
    voutMin: Rational;
    voutMax: Rational;
    worstCaseErrorPct: Rational;
    worstCaseErrorVolts: Rational;
    targetInRange: boolean;
  }

  const exact: ExactCandidate[] = [];
  for (const item of shortlist) {
    const r1Val = values[item.i];
    const r2Val = values[item.j];
    const r1 = makeRational(r1Val.milli, 1000n);
    const r2 = makeRational(r2Val.milli, 1000n);
    const totalR = add(r1, r2);
    if (minTotalR !== null && cmp(totalR, minTotalR) < 0) continue;
    if (maxTotalR !== null && cmp(totalR, maxTotalR) > 0) continue;

    const r2eff = rload ? parallel(r2, rload) : r2;
    const vout = div(mul(vcc, r2eff), add(r1, r2eff));
    const diff = sub(vout, voutTarget);
    const errorPct = div(mul(diff, HUNDRED), voutTarget);
    const absErrorPct = absRat(errorPct);

    // Bornes pire cas exactes (R1/R2 et VCC à leurs extrêmes défavorables)
    const r1Min = mul(r1, t1Minus);
    const r1Max = mul(r1, t1Plus);
    const r2Min = mul(r2, t2Minus);
    const r2Max = mul(r2, t2Plus);
    const vccMin = mul(vcc, tvMinus);
    const vccMax = mul(vcc, tvPlus);
    const r2EffMin = rload ? parallel(r2Min, rload) : r2Min;
    const r2EffMax = rload ? parallel(r2Max, rload) : r2Max;
    const voutMin = div(mul(vccMin, r2EffMin), add(r1Max, r2EffMin));
    const voutMax = div(mul(vccMax, r2EffMax), add(r1Min, r2EffMax));

    const devMin = absRat(sub(voutMin, voutTarget));
    const devMax = absRat(sub(voutMax, voutTarget));
    const worstDev = maxRat(devMin, devMax);
    const worstCaseErrorPct = div(mul(worstDev, HUNDRED), voutTarget);
    const targetInRange =
      cmp(voutMin, voutTarget) <= 0 && cmp(voutMax, voutTarget) >= 0;

    exact.push({
      r1Milli: r1Val.milli,
      r2Milli: r2Val.milli,
      r1,
      r2,
      totalR,
      vout,
      errorPct,
      absErrorPct,
      voutMin,
      voutMax,
      worstCaseErrorPct,
      worstCaseErrorVolts: worstDev,
      targetInRange,
    });
  }

  if (exact.length === 0) {
    return { ok: false, error: "Aucune combinaison ne respecte les contraintes d'impédance." };
  }

  const compare = (a: ExactCandidate, b: ExactCandidate): number => {
    if (sortBy === 'worst') {
      const c = cmp(a.worstCaseErrorPct, b.worstCaseErrorPct);
      if (c !== 0) return c;
      const n = cmp(a.absErrorPct, b.absErrorPct);
      if (n !== 0) return n;
    } else {
      const c = cmp(a.absErrorPct, b.absErrorPct);
      if (c !== 0) return c;
      const w = cmp(a.worstCaseErrorPct, b.worstCaseErrorPct);
      if (w !== 0) return w;
    }
    return cmp(a.totalR, b.totalR);
  };
  exact.sort(compare);

  // Regroupement final par rapport exact pour garantir des résultats variés.
  let selected: ExactCandidate[];
  if (rload === null) {
    const byRatio = new Map<string, ExactCandidate>();
    const ratioDistance = (c: ExactCandidate): number => {
      const totalNum = toNumber(c.totalR);
      if (totalNum <= 0) return Number.POSITIVE_INFINITY;
      return Math.abs(Math.log10(totalNum) - logPreferred);
    };
    for (const c of exact) {
      const g = gcd(c.r1Milli, c.r2Milli);
      const key = `${c.r1Milli / g}/${c.r2Milli / g}`;
      const prev = byRatio.get(key);
      if (!prev) {
        byRatio.set(key, c);
      } else {
        const dNew = ratioDistance(c);
        const dPrev = ratioDistance(prev);
        if (
          dNew < dPrev - 1e-12 ||
          (Math.abs(dNew - dPrev) <= 1e-12 && cmp(c.totalR, prev.totalR) < 0)
        ) {
          byRatio.set(key, c);
        }
      }
    }
    selected = Array.from(byRatio.values());
  } else {
    const seen = new Map<string, ExactCandidate>();
    for (const c of exact) {
      seen.set(`${c.r1Milli}/${c.r2Milli}`, c);
    }
    selected = Array.from(seen.values());
  }
  selected.sort(compare);

  const results: SynthesisCandidate[] = selected.slice(0, limit).map((c) => {
    const divider = calculateDivider({
      vcc,
      r1: c.r1,
      r2: c.r2,
      rload,
      tolR1Pct,
      tolR2Pct,
      tolVccPct,
    });
    return {
      r1: c.r1,
      r2: c.r2,
      r1Input: milliToInput(c.r1Milli),
      r2Input: milliToInput(c.r2Milli),
      totalR: c.totalR,
      vout: c.vout,
      voutOpen: divider.voutOpen,
      errorVolts: sub(c.vout, voutTarget),
      errorPct: c.errorPct,
      absErrorPct: c.absErrorPct,
      currentTotal: divider.currentTotal,
      powerTotal: divider.powerTotal,
      voutMin: divider.voutMin,
      voutMax: divider.voutMax,
      tolHalfPct: divider.toleranceHalfPct,
      rssHalfPct: divider.rssHalfPct,
      worstCaseErrorPct: c.worstCaseErrorPct,
      worstCaseErrorVolts: c.worstCaseErrorVolts,
      targetInRange: c.targetInRange,
      divider,
    };
  });

  return { ok: true, results, evaluated: values.length * values.length };
}
