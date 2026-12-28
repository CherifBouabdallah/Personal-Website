import { useEffect, useState } from "react";

/** Don't hold a page's entrance back for longer than this on a slow connection. */
const TIMEOUT_MS = 2000;

function useReady(load: () => Promise<unknown>, key: string): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => alive && setReady(true);
    const timer = setTimeout(done, TIMEOUT_MS);
    load().then(done, done);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ready;
}

/**
 * True once these fonts (CSS shorthand, e.g. '700 1em "Playfair Display Variable"')
 * can be used, so scroll effects can measure the final layout. The font files are
 * bundled with the page's own stylesheet.
 */
export function useFontsReady(fonts: string[]): boolean {
  return useReady(() => Promise.all(fonts.map((font) => document.fonts.load(font))), fonts.join());
}

// One entry per stylesheet, shared by every mount, so each loads once per session.
const stylesheets = new Map<string, Promise<void>>();

/** For fonts whose license wants them served by their own host. */
export function useHostedFont(href: string): boolean {
  return useReady(() => {
    let load = stylesheets.get(href);
    if (!load) {
      load = new Promise<void>((resolve, reject) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.onload = () => resolve();
        link.onerror = reject; // fall back to system fonts
        document.head.appendChild(link);
      });
      stylesheets.set(href, load);
    }
    // The browser only requests font files once text uses them: give it a frame.
    return load.then(() => new Promise(requestAnimationFrame)).then(() => document.fonts.ready);
  }, href);
}
