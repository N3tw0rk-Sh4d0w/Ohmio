import { describe, expect, it } from 'vitest';
import {
  add,
  div,
  formatFixed,
  formatSignificant,
  fromDecimalString,
  makeRational,
  mul,
  sub,
} from '../src/lib/rational';
import { formatSI, parseEngineering, parsePercent } from '../src/lib/engineering';

describe('arithmétique rationnelle exacte', () => {
  it('normalise et calcule les fractions sans perte', () => {
    const unTiers = makeRational(1n, 3n);
    const deuxTiers = makeRational(2n, 3n);
    const somme = add(unTiers, deuxTiers);
    expect(somme).toEqual({ n: 1n, d: 1n });
    expect(div(makeRational(1n, 10n), makeRational(3n, 10n))).toEqual({ n: 1n, d: 3n });
    expect(sub(makeRational(5n, 2n), makeRational(2n, 2n))).toEqual({ n: 3n, d: 2n });
    expect(mul(makeRational(3n, 4n), makeRational(8n, 9n))).toEqual({ n: 2n, d: 3n });
  });

  it('convertit les décimaux exactement (0,1 + 0,2 = 0,3)', () => {
    const a = fromDecimalString('0,1');
    const b = fromDecimalString('0.2');
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    const s = add(a!, b!);
    expect(s).toEqual({ n: 3n, d: 10n });
    expect(fromDecimalString('1e-3')).toEqual({ n: 1n, d: 1000n });
    expect(fromDecimalString('2.5e2')).toEqual({ n: 250n, d: 1n });
    expect(fromDecimalString('abc')).toBeNull();
    expect(fromDecimalString('')).toBeNull();
  });

  it('formate avec arrondi exact et chiffres significatifs', () => {
    expect(formatSignificant(makeRational(5n, 2n), 8)).toBe('2.5');
    expect(formatSignificant(makeRational(1n, 3n), 8)).toBe('0.33333333');
    expect(formatSignificant(makeRational(999n, 100n), 2)).toBe('10');
    expect(formatSignificant(makeRational(999n, 10000n), 2)).toBe('0.1');
    expect(formatSignificant(makeRational(-2375n, 1000n), 8)).toBe('-2.375');
    expect(formatSignificant(makeRational(123456n), 3)).toBe('123000');
    expect(formatFixed(makeRational(1n, 3n), 2)).toBe('0.33');
    expect(formatFixed(makeRational(-2n, 3n), 2)).toBe('-0.67');
    expect(formatFixed(makeRational(1n, 8n), 2)).toBe('0.13');
    expect(formatFixed(makeRational(5n, 2n), 2)).toBe('2.50');
  });
});

describe('analyse des saisies d’ingénieur', () => {
  it('accepte les notations usuelles', () => {
    expect(parseEngineering('4k7')).toEqual({ n: 4700n, d: 1n });
    expect(parseEngineering('1M2')).toEqual({ n: 1200000n, d: 1n });
    expect(parseEngineering('4R7')).toEqual({ n: 47n, d: 10n });
    expect(parseEngineering('R47')).toEqual({ n: 47n, d: 100n });
    expect(parseEngineering('10kΩ')).toEqual({ n: 10000n, d: 1n });
    expect(parseEngineering('4,7k')).toEqual({ n: 4700n, d: 1n });
    expect(parseEngineering('2.2M')).toEqual({ n: 2200000n, d: 1n });
    expect(parseEngineering('1e3')).toEqual({ n: 1000n, d: 1n });
    expect(parseEngineering('470u')).toEqual({ n: 47n, d: 100000n });
    expect(parseEngineering('5V')).toEqual({ n: 5n, d: 1n });
    expect(parseEngineering('500mV')).toEqual({ n: 1n, d: 2n });
    expect(parseEngineering(' 1,5 kΩ ')).toEqual({ n: 1500n, d: 1n });
    expect(parseEngineering('1m5')).toEqual({ n: 3n, d: 2000n });
    expect(parsePercent('5 %')).toEqual({ n: 5n, d: 1n });
    expect(parsePercent('0,1%')).toEqual({ n: 1n, d: 10n });
  });

  it('rejette les saisies invalides', () => {
    expect(parseEngineering('')).toBeNull();
    expect(parseEngineering('abc')).toBeNull();
    expect(parseEngineering('4k7k')).toBeNull();
    expect(parseEngineering('1..2')).toBeNull();
    expect(parseEngineering('4.7.2')).toBeNull();
    expect(parsePercent('%')).toBeNull();
  });

  it('formate avec préfixes SI', () => {
    expect(formatSI(makeRational(4700n), 'Ω')).toBe('4.7 kΩ');
    expect(formatSI(makeRational(1000000n), 'Ω')).toBe('1 MΩ');
    expect(formatSI(makeRational(1n, 100n), 'Ω')).toBe('10 mΩ');
    expect(formatSI(makeRational(333n, 1000000n), 'A')).toBe('333 µA');
    expect(formatSI(makeRational(25n, 10000n), 'V')).toBe('2.5 mV');
    expect(formatSI(makeRational(0n), 'V')).toBe('0 V');
  });
});
