import Lenis from "lenis";
import { useEffect } from "react";
import { useMotionPrefs } from "./motion";

// The one smooth scroller. Everything that scrolls or locks the page goes
// through this module; every function falls back to native scrolling when
// Lenis is off (reduced motion, or not started yet).
let lenis: Lenis | null = null;

const DURATION_S = 1;

/** Runs Lenis while `enabled`, unless the visitor asked for reduced motion. */
export function useSmoothScroll(enabled: boolean) {
  const { reduced } = useMotionPrefs();

  useEffect(() => {
    if (!enabled || reduced) return;
    const instance = new Lenis({
      duration: DURATION_S,
      easing: (t) => 1 - Math.pow(1 - t, 5), // easeOutQuint
      wheelMultiplier: 1.15,
      autoRaf: true,
    });
    lenis = instance;
    return () => {
      instance.destroy();
      lenis = null;
    };
  }, [enabled, reduced]);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

/** Returns roughly how long the scroll will take, in ms. */
export function scrollToElement(el: HTMLElement, { immediate = false } = {}): number {
  if (lenis && !immediate) {
    lenis.scrollTo(el, { force: true });
    return DURATION_S * 1000;
  }
  if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView();
  return 0;
}

/** Freezes the page behind an overlay; call the returned function to release it. */
export function lockScroll() {
  document.documentElement.style.overflow = "hidden";
  lenis?.stop();
  return () => {
    document.documentElement.style.overflow = "";
    lenis?.start();
  };
}

/** Call after something changes the page height outside React's normal flow. */
export function remeasureScroll() {
  lenis?.resize();
}
