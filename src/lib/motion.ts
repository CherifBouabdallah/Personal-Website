import { useReducedMotion } from "framer-motion";

/** Deceleration curve for general reveals and exits. */
export const EASE_ENTER = [0.16, 1, 0.3, 1] as const;

/** Slightly softer curve for the per-character title reveal. */
export const EASE_ENTER_CHAR = [0.21, 1, 0.36, 1] as const;

/** Lands past the mark and settles back, like a printing plate hitting paper. */
export const EASE_STRIKE = [0.34, 1.7, 0.64, 1] as const;

/** Portfolio card <-> modal shared-element morph. */
export const SPRING_MORPH = { type: "spring", stiffness: 180, damping: 25 } as const;

/** Popups and small interactive elements. */
export const SPRING_UI = { type: "spring", stiffness: 380, damping: 26 } as const;

/** Sliding underlines (navbar, language switch). */
export const SPRING_UNDERLINE = { type: "spring", duration: 0.38, bounce: 0 } as const;

const INSTANT = { duration: 0 } as const;

/**
 * Every animated surface uses this instead of useReducedMotion() directly, so
 * reduced-motion handling is the same site-wide.
 */
export function useMotionPrefs() {
  const reduced = Boolean(useReducedMotion());
  const transition = <T extends object>(full: T): T | typeof INSTANT => (reduced ? INSTANT : full);
  return { reduced, transition };
}
