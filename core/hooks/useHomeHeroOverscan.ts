import { prepareHomeHeroOverscan } from 'lib/homeHeroOverscan';
import { useEffect } from 'react';

/**
 * Safari can cache its solid scroll-pocket fill when the initial scroll happens
 * before WebGL has painted. Once the canvas is actually visible, move by one
 * CSS pixel and back to encourage a fresh compositor sample. Never do this
 * after an interaction or on an ordinary reading position.
 */
function refreshScrollPocketWhenReady(offset: number) {
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement;
  let frame = 0;
  let timer = 0;
  let queued = false;

  const canRefresh = () =>
    !signal.aborted &&
    !location.hash &&
    parseFloat(root.style.getPropertyValue('--home-hero-overscan')) ===
      offset &&
    Math.abs((window.visualViewport?.scale ?? 1) - 1) < 0.01;

  const stop = () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
  };

  const queueRefresh = () => {
    if (queued || !canRefresh()) return;
    queued = true;
    window.clearTimeout(timer);

    frame = requestAnimationFrame(() => {
      if (!canRefresh()) {
        stop();
        return;
      }
      if (window.scrollY <= 1) window.scrollTo(0, offset);

      frame = requestAnimationFrame(() => {
        if (!canRefresh() || Math.abs(window.scrollY - offset) > 1) {
          stop();
          return;
        }
        window.scrollTo(0, offset + 1);
        frame = requestAnimationFrame(() => {
          if (canRefresh() && Math.abs(window.scrollY - (offset + 1)) < 0.5) {
            window.scrollTo(0, offset);
          }
          stop();
        });
      });
    });
  };

  const findReadyCanvas = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      '#main-canvas canvas[data-ready="true"]'
    );
    if (!canvas) return;

    observer.disconnect();
    const style = getComputedStyle(canvas);
    if (style.animationName === 'none' || Number(style.opacity) >= 0.99) {
      queueRefresh();
      return;
    }

    // Wait for the existing fade-in, not just for the canvas to be allocated.
    canvas.addEventListener('animationend', queueRefresh, {
      once: true,
      signal,
    });
    timer = window.setTimeout(queueRefresh, 750);
  };

  const observer = new MutationObserver(findReadyCanvas);
  observer.observe(
    document.querySelector('[data-ask-list-path="/"]') ?? document.body,
    {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-ready'],
    }
  );

  // User input always wins over an initial-load cosmetic adjustment.
  for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
    window.addEventListener(event, stop, {
      capture: true,
      passive: true,
      signal,
    });
  }

  findReadyCanvas();
  return stop;
}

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

    const navigation = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const stopRefresh =
      offset &&
      !location.hash &&
      (!initialized || navigation?.type !== 'back_forward')
        ? refreshScrollPocketWhenReady(offset)
        : undefined;

    const portrait = window.matchMedia('(orientation: portrait)');
    const onOrientation = () => prepareHomeHeroOverscan();
    portrait.addEventListener('change', onOrientation);
    return () => {
      cancelAnimationFrame(frame);
      stopRefresh?.();
      portrait.removeEventListener('change', onOrientation);
      root.style.removeProperty('--home-hero-overscan');
    };
  }, []);
}
