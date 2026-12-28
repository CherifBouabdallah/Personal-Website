import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { SECTIONS, type SectionId } from "../data/sections";
import { useLanguage } from "../lib/language";
import { SPRING_UNDERLINE, useMotionPrefs } from "../lib/motion";

/**
 * Whether the navbar currently sits over the Portfolio section, the one cream
 * section on a dark site. Uses the real geometry: the active section changes
 * well before the cream actually reaches the top of the screen.
 */
function useOverLightSection(navRef: React.RefObject<HTMLElement | null>, activeSection: SectionId | null) {
  const [overLight, setOverLight] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const nav = navRef.current?.getBoundingClientRect();
      const light = document.getElementById("portfolio")?.getBoundingClientRect();
      const middle = nav ? nav.top + nav.height / 2 : 0;
      setOverLight(Boolean(nav && light && middle >= light.top && middle <= light.bottom));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [navRef, activeSection]);

  return overLight;
}

export default function Navbar({ activeSection }: { activeSection: SectionId | null }) {
  const { t } = useLanguage();
  const { transition } = useMotionPrefs();
  const navRef = useRef<HTMLElement>(null);
  const [underline, setUnderline] = useState<{ left: number; width: number } | null>(null);
  const overLight = useOverLightSection(navRef, activeSection);

  // Track the active link, including when fonts load or labels change language.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setUnderline(link && { left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeSection, t]);

  return (
    <nav
      ref={navRef}
      aria-label={t.nav.label}
      className={`pointer-events-auto relative flex items-center gap-10 border-b px-6 py-3 font-mono text-[9px] uppercase tracking-[0.25em] select-none sm:text-[10px] md:gap-16 ${
        overLight ? "border-theme-bg/15 text-theme-bg" : "border-theme-text/10 text-theme-text"
      }`}
    >
      {SECTIONS.map(({ id, path }) => {
        const active = activeSection === id;
        const label = t.nav[id];
        return (
          <Link
            key={id}
            to={path}
            aria-current={active ? "page" : undefined}
            data-text={label}
            className={`bold-stable inline-flex flex-col items-center py-1.5 ${active ? "font-bold" : "opacity-80 hover:opacity-100"}`}
          >
            {label}
          </Link>
        );
      })}

      {underline && (
        <motion.span
          aria-hidden
          className="absolute bottom-3 left-0 h-[1.5px] bg-current"
          initial={false}
          animate={{ x: underline.left, width: underline.width }}
          transition={transition(SPRING_UNDERLINE)}
        />
      )}
    </nav>
  );
}
