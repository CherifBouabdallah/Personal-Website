import { useLayoutEffect, useRef } from "react";
import { NavigationType, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { normalizePath } from "../data/routes";
import { SECTIONS, sectionForPath, type SectionId } from "../data/sections";
import { scrollToElement } from "../lib/scroll";
import Contact from "./Contact";
import Home from "./Home";
import Portfolio from "./Portfolio";

/** The section the visitor is reading: the last one whose top passed 35% of the screen. */
function sectionInView(): SectionId {
  const { innerHeight, scrollY } = window;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 100) return "contact";
  let current: SectionId = "home";
  for (const { id } of SECTIONS) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= innerHeight * 0.35) current = id;
  }
  return current;
}

/**
 * Home, Portfolio and Contact on one scrolling page, each with its own URL.
 * The URL is the single source of truth and both sides follow it: links and the
 * back button scroll to the section, and scrolling replaces the URL.
 */
export default function MainPage() {
  const { pathname, key, state } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const section = sectionForPath(normalizePath(pathname)) ?? "home";

  const mounted = useRef(false);
  const travellingUntil = useRef(0);

  // URL -> scroll. Runs before paint so a direct link opens on its section.
  useLayoutEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    // The scroll spy below only reports where the page already is. (Its entry
    // stays in the history, so coming back to it later must scroll.)
    if (!first && navigationType === NavigationType.Replace && state?.fromScroll) return;
    const el = document.getElementById(section);
    if (!el) return;
    travellingUntil.current = performance.now() + scrollToElement(el, { immediate: first });
    // `key` changes on every navigation, so clicking the current section's link works too.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Scroll -> URL. A layout effect, so it stops listening the moment the page is
  // left: the next page resets the scroll, which must not count as "went home".
  useLayoutEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      // Don't flash through the sections in between while a link is scrolling.
      if (performance.now() < travellingUntil.current - 50) return;
      const current = sectionInView();
      if (current === section) return;
      const path = SECTIONS.find(({ id }) => id === current)!.path;
      navigate(path, { replace: true, state: { fromScroll: true } });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(sync);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scrollend", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scrollend", schedule);
    };
  }, [navigate, section]);

  return (
    <main>
      <Home />
      <Portfolio />
      <Contact />
    </main>
  );
}
