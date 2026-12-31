/**
 * Reserve real document pixels before the home hero, so Safari has live
 * canvas pixels to composite underneath its top scroll pocket. Unlike a
 * fullscreen experience, nothing pins or cancels document scrolling.
 *
 * Keep this function self-contained: the initial HTML runs it before hydration.
 */
export function prepareHomeHeroOverscan() {
  const root = document.documentElement;
  const { userAgent, standalone } = navigator as Navigator & {
    standalone?: boolean;
  };
  const isPortraitSafari =
    /iPhone/.test(userAgent) &&
    /Version\/\d+.* Safari\//.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(userAgent) &&
    !standalone &&
    window.matchMedia('(display-mode: browser)').matches &&
    window.matchMedia('(orientation: portrait)').matches;

  if (!isPortraitSafari) {
    root.style.removeProperty('--home-hero-overscan');
    return 0;
  }

  // Safari changes innerHeight as its bars animate. Once active, hold the
  // geometry stable until the home route or portrait orientation is left.
  const existing = parseFloat(
    root.style.getPropertyValue('--home-hero-overscan')
  );
  if (existing > 0) return existing;

  const chrome = window.outerHeight - window.innerHeight;
  const scale = window.visualViewport?.scale ?? 1;
  if (
    chrome < 44 ||
    chrome > window.outerHeight * 0.3 ||
    Math.abs(scale - 1) > 0.01
  ) {
    return 0;
  }

  // The same initial offset verified on iPhone for the fullscreen canvas.
  const offset = 66;
  root.style.setProperty('--home-hero-overscan', `${offset}px`);
  return offset;
}

/** Execute before Next hydration, while the initial document is being parsed. */
export const homeHeroOverscanBoot = `(() => {
  const prepare = ${prepareHomeHeroOverscan.toString()};
  const offset = prepare();
  const navigation = performance.getEntriesByType('navigation')[0];
  if (!offset || location.hash || (navigation && navigation.type !== 'navigate')) return;
  const nudge = () => {
    if (window.scrollY <= 1 && document.documentElement.style.getPropertyValue('--home-hero-overscan')) {
      window.scrollTo(0, offset);
    }
  };
  nudge();
  if (window.scrollY <= 1) requestAnimationFrame(nudge);
})();`;
