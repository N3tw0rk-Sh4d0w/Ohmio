import { describe, expect, it } from 'vitest';
import { calculateDivider } from '../src/lib/divider';
import { monteCarloDivider } from '../src/lib/monteCarlo';
import { makeRational } from '../src/lib/rational';

const r = (n: bigint, d: bigint = 1n) => makeRational(n, d);

const base = {
  vcc: r(5n),
  r1: r(10000n),
  r2: r(10000n),
  rload: null,
  tolR1Pct: r(5n),
  tolR2Pct: r(5n),
  tolVccPct: r(0n),
};

describe('simulation Monte-Carlo', () => {
  it('est déterministe pour une même configuration', () => {
    const a = monteCarloDivider({ ...base, samples: 3000, seed: 42 });
    const b = monteCarloDivider({ ...base, samples: 3000, seed: 42 });
    expect(a).toEqual(b);
  });

  it('reste dans les bornes pire cas exactes', () => {
    const params = { ...base, tolR1Pct: r(5n), tolR2Pct: r(5n), tolVccPct: r(2n) };
    const exact = calculateDivider(params);
    const mc = monteCarloDivider({ ...params, samples: 20_000 });
    const min = Number(exact.voutMin.n) / Number(exact.voutMin.d);
    const max = Number(exact.voutMax.n) / Number(exact.voutMax.d);
    expect(mc.p025).toBeGreaterThanOrEqual(min);
    expect(mc.p975).toBeLessThanOrEqual(max);
    expect(mc.mean).toBeGreaterThan(min);
    expect(mc.mean).toBeLessThan(max);
  });

  it('sans tolérance, tous les tirages valent la sortie nominale', () => {
    const mc = monteCarloDivider({
      ...base,
      tolR1Pct: r(0n),
      tolR2Pct: r(0n),
      tolVccPct: r(0n),
      samples: 2000,
    });
    expect(mc.mean).toBeCloseTo(2.5, 12);
    expect(mc.std).toBe(0);
    expect(mc.p025).toBeCloseTo(2.5, 12);
    expect(mc.p975).toBeCloseTo(2.5, 12);
    expect(mc.within1Pct).toBe(100);
    expect(mc.within2Pct).toBe(100);
  });

  it('retrouve l’écart-type linéarisé attendu (10k/10k ±5 %)', () => {
    const mc = monteCarloDivider({ ...base, samples: 40_000 });
    // σ ≈ Vout · s · tol / √3 · √2 avec s = 0,5 et tol = 5 %
    const expected = 2.5 * 0.5 * (0.05 / Math.sqrt(3)) * Math.SQRT2;
    expect(mc.mean).toBeCloseTo(2.5, 2);
    expect(mc.std).toBeCloseTo(expected, 2);
    expect(mc.p025).toBeLessThan(mc.p975);
    expect(mc.within1Pct).toBeGreaterThan(0);
    expect(mc.within2Pct).toBeGreaterThan(mc.within1Pct);
  });

  it('gère une charge et des tolérances séparées', () => {
    const mc = monteCarloDivider({
      ...base,
      rload: r(10000n),
      tolR1Pct: r(1n),
      tolR2Pct: r(10n),
      tolVccPct: r(3n),
      samples: 10_000,
    });
    // 5 V × (10k∥10k) / (10k + 5k) = 5/3 V
    expect(mc.nominal).toBeCloseTo(5 / 3, 12);
    expect(mc.mean).toBeCloseTo(5 / 3, 2);
    expect(mc.within1Pct).toBeGreaterThanOrEqual(0);
    expect(mc.within1Pct).toBeLessThanOrEqual(100);
  });
});
