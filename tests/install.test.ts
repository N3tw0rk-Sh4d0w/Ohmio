import { describe, expect, it } from 'vitest';
import { installPlatformFrom } from '../src/lib/install.svelte';

describe('installation PWA — détection de plateforme', () => {
  it('reconnaît iPhone, iPad et Mac tactile comme iOS', () => {
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('ios');
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
      ),
    ).toBe('ios');
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15',
        5,
      ),
    ).toBe('ios');
  });

  it('reconnaît Android et bascule sur ordinateur sinon', () => {
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
      ),
    ).toBe('android');
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      ),
    ).toBe('desktop');
    expect(
      installPlatformFrom(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15',
        0,
      ),
    ).toBe('desktop');
    expect(installPlatformFrom('')).toBe('desktop');
  });
});
