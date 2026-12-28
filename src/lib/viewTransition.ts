import { useCallback, type MouseEvent } from "react";
import { useNavigate, type NavigateOptions } from "react-router-dom";

/** A slow page shouldn't leave the visitor looking at a frozen picture. */
const TIMEOUT_MS = 700;

function appears(selector: string) {
  return new Promise<void>((resolve) => {
    const done = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => document.querySelector(selector) && done());
    const timer = setTimeout(done, TIMEOUT_MS);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

/**
 * Navigates while the browser morphs one element into another: the element
 * marked data-morph on this page grows (or shrinks) into the one on the next.
 * Browsers without view transitions, and reduced motion, just navigate.
 */
export function useMorphNavigate() {
  const navigate = useNavigate();
  return useCallback(
    (to: string, options?: NavigateOptions) => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || still) {
        navigate(to, options);
        return;
      }
      const from = document.querySelector<HTMLElement>("[data-morph]");
      document.startViewTransition(async () => {
        from?.removeAttribute("data-morph");
        const arrived = appears("[data-morph]");
        navigate(to, options);
        await arrived;
      });
    },
    [navigate],
  );
}

/** A plain click; ctrl/cmd/middle clicks keep opening a new tab. */
export const isPlainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
