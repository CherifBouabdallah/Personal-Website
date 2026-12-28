import { useEffect, useState } from "react";

/** Don't hold a page's entrance back for longer than this on a slow font host. */
const TIMEOUT_MS = 2000;

// One entry per stylesheet, shared by every mount, so each loads once per session.
const loads = new Map<string, Promise<void>>();

function loadStylesheet(href: string): Promise<void> {
  let load = loads.get(href);
  if (!load) {
    load = new Promise<void>((resolve) => {
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = href;
      stylesheet.onload = () => resolve();
      stylesheet.onerror = () => resolve(); // fall back to system fonts
      document.head.appendChild(stylesheet);
    });
    loads.set(href, load);
  }
  return load;
}

/**
 * Loads webfonts only one route needs, instead of globally in index.html.
 * Returns true once they're usable, so scroll effects can measure final layout.
 */
export function useRouteFonts(href: string): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const done = () => alive && setReady(true);
    const timer = setTimeout(done, TIMEOUT_MS);

    loadStylesheet(href)
      // The browser only requests font files once text uses them: give it a frame.
      .then(() => new Promise(requestAnimationFrame))
      .then(() => document.fonts.ready)
      .then(done);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [href]);

  return ready;
}

export const VORTEX_FONTS =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Geist+Mono:wght@100..900&display=swap";

// Fontshare only returns the first family of a request: one family per URL.
export const KIRI_FONTS =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&display=swap";

export const OLYMPUS_FONTS =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Source+Serif+4:ital,opsz,wght@0,8..60,300..600;1,8..60,300..600&family=JetBrains+Mono:wght@300..700&display=swap";
