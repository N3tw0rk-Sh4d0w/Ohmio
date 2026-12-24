import { describe, expect, it } from 'vitest';
import { pageFromLocation, pathForPage } from '../src/lib/route';

describe('navigation — accueil et calculateur', () => {
  it('affiche l’accueil à la racine et le calculateur sur /app', () => {
    expect(pageFromLocation('/')).toBe('home');
    expect(pageFromLocation('')).toBe('home');
    expect(pageFromLocation('/app')).toBe('app');
    expect(pageFromLocation('/app/')).toBe('app');
    expect(pathForPage('home')).toBe('/');
    expect(pathForPage('app')).toBe('/app');
  });

  it('ouvre le calculateur depuis un lien de partage', () => {
    expect(pageFromLocation('/', '#s=abc123')).toBe('app');
    expect(pageFromLocation('/', '#foo=1&s=abc123')).toBe('app');
    expect(pageFromLocation('/', '#autre')).toBe('home');
  });
});
