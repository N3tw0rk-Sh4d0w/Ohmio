import { describe, expect, it } from 'vitest';
import { calculateDivider } from '../src/lib/divider';
import { makeRational, toNumber, formatSignificant } from '../src/lib/rational';

const r = (n: bigint, d: bigint = 1n) => makeRational(n, d);

describe('calcul du pont diviseur', () => {
  it('retrouve l’exemple de référence ResDivider (5 V, 10k/10k, ±5 %)', () => {
    const res = calculateDivider({
      vcc: r(5n),
      r1: r(10000n),
      r2: r(10000n),
      rload: null,
      tolR1Pct: r(5n),
      tolR2Pct: r(5n),
      tolVccPct: r(0n),
    });

    expect(res.vout).toEqual(r(5n, 2n));
    expect(res.voutOpen).toEqual(r(5n, 2n));
    expect(res.voutMin).toEqual(r(2375n, 1000n));
    expect(res.voutMax).toEqual(r(2625n, 1000n));
    expect(res.toleranceHalfPct).toEqual(r(5n));
    expect(res.toleranceSpanPct).toEqual(r(10n));
    expect(res.rssHalfPct).toBeCloseTo(3.5355339059, 8);
    expect(res.currentTotal).toEqual(r(1n, 4000n));
    expect(res.powerR1).toEqual(r(1n, 1600n));
    expect(res.powerR2).toEqual(r(1n, 1600n));
    expect(res.powerTotal).toEqual(r(1n, 800n));
    expect(res.rth).toEqual(r(5000n));
  });

  it('calcule précisément un rapport non trivial (12 V, 10k/4,7k)', () => {
    const res = calculateDivider({
      vcc: r(12n),
      r1: r(10000n),
      r2: r(4700n),
      rload: null,
      tolR1Pct: r(0n),
      tolR2Pct: r(0n),
      tolVccPct: r(0n),
    });
    // 12 × 4700 / 14700 = 188/49 ≈ 3,836734693877551…
    expect(res.vout).toEqual(r(188n, 49n));
    expect(formatSignificant(res.vout, 10)).toBe('3.836734694');
    expect(res.voutMin).toEqual(res.vout);
    expect(res.voutMax).toEqual(res.vout);
  });

  it('prend en compte une charge en parallèle sur R2', () => {
    const res = calculateDivider({
      vcc: r(5n),
      r1: r(10000n),
      r2: r(10000n),
      rload: r(10000n),
      tolR1Pct: r(0n),
      tolR2Pct: r(0n),
      tolVccPct: r(0n),
    });

    expect(res.r2Effective).toEqual(r(5000n));
    expect(res.voutOpen).toEqual(r(5n, 2n));
    expect(res.vout).toEqual(r(5n, 3n));
    expect(res.loadDrop).toEqual(r(5n, 6n));
    expect(res.currentTotal).toEqual(r(1n, 3000n));
    expect(res.currentR2).toEqual(res.currentLoad);
    expect(res.currentLoad).toEqual(r(1n, 6000n));
    expect(res.powerR1).toEqual(r(1n, 900n));
    expect(res.powerR2).toEqual(r(1n, 3600n));
    expect(res.powerLoad).toEqual(r(1n, 3600n));
    expect(res.powerTotal).toEqual(r(1n, 600n));
    // Conservation de la puissance totale
    expect(res.powerTotal).toEqual(
      makeRational(
        res.powerR1.n * res.powerR2.d * res.powerLoad.d +
          res.powerR2.n * res.powerR1.d * res.powerLoad.d +
          res.powerLoad.n * res.powerR1.d * res.powerR2.d,
        res.powerR1.d * res.powerR2.d * res.powerLoad.d,
      ),
    );
  });

  it('inclut la tolérance de VCC dans le pire cas', () => {
    const res = calculateDivider({
      vcc: r(5n),
      r1: r(10000n),
      r2: r(10000n),
      rload: null,
      tolR1Pct: r(0n),
      tolR2Pct: r(0n),
      tolVccPct: r(10n),
    });
    expect(res.voutMin).toEqual(r(2250n, 1000n));
    expect(res.voutMax).toEqual(r(2750n, 1000n));
    expect(res.toleranceHalfPct).toEqual(r(10n));
    expect(res.rssHalfPct).toBeCloseTo(10, 10);
  });

  it('reste cohérent avec une charge et des tolérances', () => {
    const res = calculateDivider({
      vcc: r(5n),
      r1: r(10000n),
      r2: r(10000n),
      rload: r(10000n),
      tolR1Pct: r(5n),
      tolR2Pct: r(5n),
      tolVccPct: r(2n),
    });
    expect(toNumber(res.voutMin)).toBeLessThan(toNumber(res.vout));
    expect(toNumber(res.voutMax)).toBeGreaterThan(toNumber(res.vout));
    expect(toNumber(res.voutMin)).toBeGreaterThan(0);
    // Les bornes pire cas reposent sur R2efficace = R2 || Rload
    expect(res.rssHalfPct).toBeGreaterThan(0);
  });

  it('rejette les valeurs non physiques', () => {
    expect(() =>
      calculateDivider({
        vcc: r(0n),
        r1: r(1000n),
        r2: r(1000n),
        rload: null,
        tolR1Pct: r(5n),
        tolR2Pct: r(5n),
        tolVccPct: r(0n),
      }),
    ).toThrow();
    expect(() =>
      calculateDivider({
        vcc: r(5n),
        r1: r(1000n),
        r2: r(1000n),
        rload: null,
        tolR1Pct: r(100n),
        tolR2Pct: r(5n),
        tolVccPct: r(0n),
      }),
    ).toThrow();
  });
});
