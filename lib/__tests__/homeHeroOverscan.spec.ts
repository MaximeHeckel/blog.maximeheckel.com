import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { prepareHomeHeroOverscan } from '../homeHeroOverscan';

const safari =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';

describe('home hero overscan', () => {
  let portrait = true;

  beforeEach(() => {
    portrait = true;
    vi.stubGlobal('navigator', { userAgent: safari });
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches:
        query === '(orientation: portrait)'
          ? portrait
          : query === '(display-mode: browser)',
    }));
    vi.stubGlobal('outerHeight', 852);
    vi.stubGlobal('innerHeight', 695);
    vi.stubGlobal('visualViewport', { scale: 1 });
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    document.documentElement.style.removeProperty('--home-hero-overscan');
    vi.unstubAllGlobals();
  });

  it('reserves the strip on an iPhone Safari tab without pinning its scroll', () => {
    expect(prepareHomeHeroOverscan()).toBe(66);
    expect(
      document.documentElement.style.getPropertyValue('--home-hero-overscan')
    ).toBe('66px');
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('keeps the canvas size stable when the browser toolbar collapses', () => {
    prepareHomeHeroOverscan();
    vi.stubGlobal('innerHeight', 830);
    expect(prepareHomeHeroOverscan()).toBe(66);
  });

  it('clears overscan in landscape', () => {
    prepareHomeHeroOverscan();
    portrait = false;
    expect(prepareHomeHeroOverscan()).toBe(0);
    expect(
      document.documentElement.style.getPropertyValue('--home-hero-overscan')
    ).toBe('');
  });

  it('does not alter another browser or a viewport without chrome', () => {
    vi.stubGlobal('navigator', {
      userAgent: safari.replace('Version/26.0', 'CriOS/26.0'),
    });
    expect(prepareHomeHeroOverscan()).toBe(0);
    vi.stubGlobal('navigator', { userAgent: safari });
    vi.stubGlobal('innerHeight', 830);
    expect(prepareHomeHeroOverscan()).toBe(0);
  });
});
