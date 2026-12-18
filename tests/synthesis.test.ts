import { describe, expect, it } from 'vitest';
import { makeRational, toNumber } from '../src/lib/rational';
import { getSeriesValues, SERIES_NAMES } from '../src/lib/series';
import { synthesize } from '../src/lib/synthesis';

const r = (n: bigint, d: bigint = 1n) => makeRational(n, d);

const baseParams = {
  vcc: r(5n),
  voutTarget: r(25n, 10n),
  series: 'E24' as const,
  rload: null,
  minTotalR: r(1000n),
  maxTotalR: r(100000n),
  tolR1Pct: r(5n),
  tolR2Pct: r(5n),
  tolVccPct: r(0n),
};

describe('séries normalisées', () => {
  it('charge les bonnes quantités de valeurs', () => {
    expect(SERIES_NAMES).toEqual(['E6', 'E12', 'E24', 'E48', 'E96']);
    const counts = Object.fromEntries(SERIES_NAMES.map((s) => [s, getSeriesValues(s).length]));
    expect(counts.E6).toBeGreaterThan(45);
    expect(counts.E24).toBeGreaterThan(150);
    expect(counts.E96).toBeGreaterThan(700);
    for (const s of SERIES_NAMES) {
      const values = getSeriesValues(s);
      for (let i = 1; i < values.length; i++) {
        expect(values[i].milli > values[i - 1].milli).toBe(true);
      }
    }
  });

  it('contient les valeurs de base attendues', () => {
    const e96 = getSeriesValues('E96').map((v) => v.milli);
    expect(e96).toContain(100000n); // 100 Ω
    expect(e96).toContain(464000n); // 464 Ω (E96)
    expect(e96).toContain(475000n); // 475 Ω (E96)
    expect(e96).toContain(10000000000n); // 10 MΩ
  });
});

describe('synthèse E-series', () => {
  it('trouve des paires exactes pour 5 V → 2,5 V en E24', () => {
    const out = synthesize(baseParams);
    expect(out.ok).toBe(true);
    if (!out.ok) return;

    expect(out.results.length).toBeGreaterThan(0);
    const best = out.results[0];
    expect(best.vout).toEqual(r(25n, 10n));
    expect(best.errorPct).toEqual(r(0n));
    expect(best.r1).toEqual(best.r2);
    expect(toNumber(best.totalR)).toBeGreaterThanOrEqual(1000);
    expect(toNumber(best.totalR)).toBeLessThanOrEqual(100000);

    // Vérifications électriques de chaque proposition
    for (const c of out.results) {
      expect(toNumber(c.voutMin)).toBeLessThanOrEqual(toNumber(c.vout));
      expect(toNumber(c.voutMax)).toBeGreaterThanOrEqual(toNumber(c.vout));
      expect(toNumber(c.currentTotal)).toBeGreaterThan(0);
      expect(toNumber(c.powerTotal)).toBeGreaterThan(0);
    }

    // Résultats triés par erreur croissante
    for (let i = 1; i < out.results.length; i++) {
      expect(toNumber(out.results[i].absErrorPct)).toBeGreaterThanOrEqual(
        toNumber(out.results[i - 1].absErrorPct),
      );
    }

    // Les doublons de rapport (ex. 10k/10k et 1k/1k) sont regroupés
    const ratios = out.results.map((c) => `${c.r1Input}/${c.r2Input}`);
    expect(new Set(ratios).size).toBe(ratios.length);
  });

  it('trouve des paires très précises en E96 pour 5 V → 3,3 V', () => {
    const out = synthesize({
      ...baseParams,
      voutTarget: r(33n, 10n),
      series: 'E96',
      minTotalR: r(1000n),
      maxTotalR: r(100000n),
      tolR1Pct: r(1n),
      tolR2Pct: r(1n),
    });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.results.length).toBe(12);
    const best = out.results[0];
    expect(toNumber(best.absErrorPct)).toBeLessThan(0.2);
    expect(toNumber(best.vout)).toBeCloseTo(3.3, 2);
    // Erreur recalculée de façon indépendante
    const voutRecalc = (5 * toNumber(best.r2)) / (toNumber(best.r1) + toNumber(best.r2));
    expect(toNumber(best.vout)).toBeCloseTo(voutRecalc, 12);
  });

  it('applique les contraintes d’impédance', () => {
    const out = synthesize({
      ...baseParams,
      minTotalR: r(20000n),
      maxTotalR: r(50000n),
    });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.results.length).toBeGreaterThan(0);
    for (const c of out.results) {
      expect(toNumber(c.totalR)).toBeGreaterThanOrEqual(20000);
      expect(toNumber(c.totalR)).toBeLessThanOrEqual(50000);
    }
  });

  it('tient compte de la charge dans la synthèse', () => {
    const out = synthesize({
      ...baseParams,
      voutTarget: r(5n, 3n),
      rload: r(10000n),
      tolR1Pct: r(0n),
      tolR2Pct: r(0n),
    });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.results.length).toBeGreaterThan(0);
    for (const c of out.results) {
      expect(toNumber(c.absErrorPct)).toBeLessThan(1);
      // La tension en charge correspond bien à la cible évaluée
      expect(toNumber(c.vout)).toBeCloseTo(toNumber(c.divider.vout), 12);
      expect(toNumber(c.vout)).toBeLessThan(toNumber(c.voutOpen));
    }
  });

  it('renvoie une erreur pertinente pour une cible impossible', () => {
    expect(synthesize({ ...baseParams, voutTarget: r(5n) }).ok).toBe(false);
    expect(synthesize({ ...baseParams, voutTarget: r(6n) }).ok).toBe(false);
    expect(synthesize({ ...baseParams, minTotalR: r(100000n), maxTotalR: r(1000n) }).ok).toBe(false);
  });

  it('respecte la limite de résultats demandée', () => {
    const out = synthesize({ ...baseParams, limit: 5 });
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.results.length).toBeLessThanOrEqual(5);
  });
});
