import { createContext, use, useLayoutEffect, useState, type ReactNode, type RefObject } from "react";
import { useScroll, type UseScrollOptions } from "framer-motion";
import { scrollToElement } from "./scroll";

/**
 * Demo pages scroll the window on their own route, and a box in the portfolio
 * preview. Inside a ScrollBox, useBoxScroll and useBoxScrollTo work in both.
 */
const BoxContext = createContext<RefObject<HTMLElement | null> | null>(null);

function findBox(el: HTMLElement | null) {
  let parent = el?.parentElement ?? null;
  while (parent && getComputedStyle(parent).overflowY !== "auto") parent = parent.parentElement;
  return parent;
}

export function ScrollBox({ isPreview, pageRef, children }: { isPreview: boolean; pageRef: RefObject<HTMLElement | null>; children: ReactNode }) {
  const [box, setBox] = useState<RefObject<HTMLElement | null> | null>(null);
  // Set before the children's scroll effects look for it.
  useLayoutEffect(() => {
    if (isPreview) setBox({ current: findBox(pageRef.current) });
  }, [isPreview, pageRef]);
  if (isPreview && !box) return null;
  return <BoxContext value={box}>{children}</BoxContext>;
}

/** Progress of `target` through the viewport or the box, 0 to 1. */
export function useBoxScroll(target: RefObject<HTMLElement | null>, offset: UseScrollOptions["offset"]) {
  const box = use(BoxContext);
  return useScroll({ target, container: box ?? undefined, offset }).scrollYProgress;
}

export function useBoxScrollTo() {
  const box = use(BoxContext);
  return (el: HTMLElement | null) => {
    if (!el) return;
    if (box?.current) {
      const top = el.getBoundingClientRect().top - box.current.getBoundingClientRect().top + box.current.scrollTop;
      box.current.scrollTo({ top, behavior: "smooth" });
    } else {
      scrollToElement(el);
    }
  };
}
