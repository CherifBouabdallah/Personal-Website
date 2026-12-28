import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2 } from "lucide-react";
import type { Project } from "../data/projects";
import { useLanguage } from "../lib/language";
import { SPRING_MORPH, useMotionPrefs } from "../lib/motion";
import { lockScroll } from "../lib/scroll";
import { isPlainClick, useMorphNavigate } from "../lib/viewTransition";

/** Show the page by then even if the morph never reports that it finished. */
const MORPH_TIMEOUT_MS = 850;

const BUTTON =
  "absolute -top-13 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 font-mono text-[10px] tracking-wider text-white transition-colors duration-300 hover:border-white/50 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Mounts the page only once the card has finished growing: both at once stutters. */
function AfterMorph({ morphed, children }: { morphed: boolean; children: ReactNode }) {
  if (!morphed) return null;
  return (
    <motion.div className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Suspense fallback={null}>{children}</Suspense>
    </motion.div>
  );
}

export default function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = useLanguage();
  const { transition } = useMotionPrefs();
  const morphTo = useMorphNavigate();
  const [morphed, setMorphed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { Page } = project;

  useEffect(() => {
    const timer = setTimeout(() => setMorphed(true), MORPH_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  // While open: the page behind is frozen and out of reach of keyboard and
  // screen readers, Escape closes, and focus goes back where it came from.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.getElementById("root")!;
    const unlockScroll = lockScroll();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    root.inert = true;
    closeRef.current?.focus({ preventScroll: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      root.inert = false;
      unlockScroll();
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal
      aria-label={project.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-black/80 px-4 md:px-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative h-[min(85vh,calc(100dvh-7.5rem))] w-full max-w-[1280px] cursor-default"
      >
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t.close} title={`${t.close} (Esc)`} className={`${BUTTON} right-0`}>
          ESC
        </button>
        <a
          href={project.path}
          onClick={(e) => {
            if (!isPlainClick(e)) return;
            e.preventDefault();
            morphTo(project.path);
          }}
          aria-label={t.openFullPage} title={t.openFullPage} className={`${BUTTON} left-0`}>
          <Maximize2 size={14} aria-hidden />
        </a>

        <motion.div
          layoutId={project.id}
          transition={transition(SPRING_MORPH)}
          onLayoutAnimationComplete={() => setMorphed(true)}
          className="no-scrollbar relative h-full w-full overflow-y-auto border border-white/10"
          style={{ borderRadius: 24, backgroundColor: project.background }}
          data-lenis-prevent
          data-morph
        >
          <AfterMorph morphed={morphed}>
            <Page isPreview />
          </AfterMorph>
          {/* What grows is the screenshot that was clicked; the live page fades in under it. */}
          <AnimatePresence>
            {!morphed && (
              <motion.img
                src={project.poster}
                alt=""
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>,
    document.body,
  );
}
