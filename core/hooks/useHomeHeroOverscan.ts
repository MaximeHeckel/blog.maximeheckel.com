import { prepareHomeHeroOverscan } from 'lib/homeHeroOverscan';
import { useEffect } from 'react';

/** Handle client-side arrivals on the home route; never pin the scroll. */
export function useHomeHeroOverscan() {
  useEffect(() => {
    const root = document.documentElement;
    const initialized = Boolean(
      root.style.getPropertyValue('--home-hero-overscan')
    );
    const offset = prepareHomeHeroOverscan();
    let frame = 0;

    // On a direct load, the pre-hydration script already prepared the layout.
    // On client navigation, wait for Next to finish its normal scroll reset.
    if (!initialized && offset && !location.hash) {
      frame = requestAnimationFrame(() => {
        if (window.scrollY <= 1 && !location.hash) window.scrollTo(0, offset);
      });
    }

    const portrait = window.matchMedia('(orientation: portrait)');
    const onOrientation = () => prepareHomeHeroOverscan();
    portrait.addEventListener('change', onOrientation);
    return () => {
      cancelAnimationFrame(frame);
      portrait.removeEventListener('change', onOrientation);
      root.style.removeProperty('--home-hero-overscan');
    };
  }, []);
}
