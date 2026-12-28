import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLocation } from "react-router-dom";
import ProjectModal from "../components/ProjectModal";
import SplitLine from "../components/SplitLine";
import { PROJECTS, type Project } from "../data/projects";
import { normalizePath } from "../data/routes";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useLanguage } from "../lib/language";
import { EASE_ENTER, SPRING_MORPH, useMotionPrefs } from "../lib/motion";
import { isPlainClick } from "../lib/viewTransition";

/** How long each project stays up while nobody is choosing. */
const TURN_S = 4.5;

/**
 * A project's screenshot; it grows into the modal on click. Mouse and touch
 * only: the row it belongs to is the real link, for keyboards and screen readers.
 */
function PosterCard({ project, onOpen, parallax = false, arriving = false }: {
  project: Project;
  onOpen: (project: Project) => void;
  parallax?: boolean;
  arriving?: boolean;
}) {
  const { t } = useLanguage();
  const { reduced, transition } = useMotionPrefs();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const drift = parallax && !reduced;

  return (
    <motion.div
      ref={ref}
      aria-hidden
      layoutId={project.id}
      // Coming back from a full page, it shrinks into its own screenshot.
      data-morph={arriving ? "" : undefined}
      onClick={() => onOpen(project)}
      transition={transition(SPRING_MORPH)}
      className="group/poster relative aspect-[16/10] w-full cursor-pointer overflow-hidden ring-1 ring-theme-bg/10 select-none"
      style={{ backgroundColor: project.background, borderRadius: 12 }}
    >
      <motion.img
        src={project.poster}
        srcSet={`${project.poster} 640w, ${project.poster.replace("thumb", "preview")} 1280w`}
        sizes="(min-width: 1024px) 40vw, 90vw"
        alt=""
        width={1280}
        height={800}
        decoding="async"
        style={drift ? { y, scale: 1.13 } : undefined}
        initial={drift || reduced ? false : { scale: 1.18 }}
        animate={drift ? undefined : { scale: 1 }}
        transition={{ duration: 1.4, ease: EASE_ENTER }}
        className="h-full w-full object-cover object-top"
      />
      <div className="absolute inset-0 hidden items-center justify-center transition-colors duration-300 group-hover/poster:bg-black/25 lg:flex">
        <span className="flex translate-y-2 items-center gap-2 rounded-full bg-theme-text px-5 py-3 font-mono text-[10px] tracking-[0.2em] text-theme-bg uppercase opacity-0 transition duration-300 group-hover/poster:translate-y-0 group-hover/poster:opacity-100">
          <ArrowRight size={12} strokeWidth={2} />
          {t.openProject}
        </span>
      </div>
    </motion.div>
  );
}

interface IndexRowProps {
  project: Project;
  /** The one whose screenshot is up. */
  current: boolean;
  /** Its turn is running out: draw the time along the rule. */
  counting: boolean;
  onHighlight: (project: Project) => void;
  onOpen: (project: Project) => void;
}

function IndexRow({ project, current, counting, onHighlight, onOpen }: IndexRowProps) {
  const { t } = useLanguage();
  // Fetch the page's code on the first sign of interest, so the click feels instant.
  const handleInterest = () => {
    project.Page.preload();
    onHighlight(project);
  };
  // The ink floods in from the side the mouse came from, and drains out where it leaves.
  const setSide = (e: PointerEvent<HTMLElement>) => {
    const { top, height } = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--side", e.clientY < top + height / 2 ? "top" : "bottom");
  };

  return (
    <a
      href={project.path}
      aria-haspopup="dialog"
      onPointerEnter={(e) => {
        setSide(e);
        handleInterest();
      }}
      onPointerLeave={setSide}
      onFocus={handleInterest}
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        onOpen(project);
      }}
      className="group relative grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b border-theme-bg/15 py-5 transition-colors duration-300 focus-visible:text-theme-text focus-visible:outline-none lg:grid-cols-[3rem_1fr_auto] lg:gap-6 lg:px-6 lg:py-8 lg:hover:text-theme-text"
    >
      <span
        aria-hidden
        className="absolute inset-0 scale-y-0 bg-theme-bg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [transform-origin:var(--side,bottom)] group-focus-visible:scale-y-100 lg:group-hover:scale-y-100"
      />
      {counting && (
        <motion.span
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-px origin-left bg-theme-bg"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: TURN_S, ease: "linear" }}
        />
      )}
      <span aria-hidden className="relative font-mono text-[11px] tracking-[0.2em] opacity-75">{project.number}</span>
      <h3
        className={`relative font-maghfirea text-[clamp(1.9rem,4.4vw,4rem)] leading-none tracking-tight transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:translate-x-3 ${
          current ? "lg:translate-x-3" : ""
        }`}
      >
        {project.title}
      </h3>
      <span className="relative font-mono text-[9px] tracking-[0.2em] whitespace-nowrap uppercase opacity-85 lg:tracking-[0.25em]">
        {t.categories[project.category]}
      </span>
    </a>
  );
}

/** The cream sheet itself: comes in narrower with rounded corners, and settles to full width. */
function Paper() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionPrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const clipPath = useTransform(scrollYProgress, [0, 0.85, 1], ["inset(0% 5% 0% 5% round 24px)", "inset(0% 0% 0% 0% round 0px)", "inset(0% 0% 0% 0% round 0px)"]);
  return <motion.div ref={ref} aria-hidden className="absolute inset-0 bg-theme-text" style={reduced ? undefined : { clipPath }} />;
}

export default function Portfolio() {
  const { t } = useLanguage();
  const { reduced } = useMotionPrefs();
  const wide = useMediaQuery("(min-width: 1024px)");
  const cameFrom = (useLocation().state as { from?: string } | null)?.from;

  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.4 });
  const [current, setCurrent] = useState<Project>(
    () => PROJECTS.find(({ path }) => cameFrom && path === normalizePath(cameFrom)) ?? PROJECTS[0],
  );
  const [choosing, setChoosing] = useState(false);
  const [open, setOpen] = useState<Project | null>(null);
  const handleClose = useCallback(() => setOpen(null), []);

  const highlight = useCallback((project: Project) => {
    setCurrent(project);
    setChoosing(true);
  }, []);

  // While nobody is choosing, the projects take turns.
  const counting = wide && inView && !choosing && !open && !reduced;
  useEffect(() => {
    if (!counting) return;
    const timer = setTimeout(() => {
      setCurrent((project) => PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length]);
    }, TURN_S * 1000);
    return () => clearTimeout(timer);
  }, [counting, current]);

  return (
    <section id="portfolio" ref={sectionRef} className="relative w-full overflow-x-clip text-theme-bg">
      <Paper />

      <div
        onPointerLeave={(e) => e.pointerType === "mouse" && setChoosing(false)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setChoosing(false)}
        className="relative flex w-full flex-col lg:min-h-screen lg:flex-row"
      >
        {/* Masthead, with the current project's screenshot */}
        <div className="flex w-full flex-col justify-center gap-10 px-6 pt-20 pb-4 lg:sticky lg:top-0 lg:h-screen lg:w-[46%] lg:py-24 lg:pr-8 lg:pl-16 xl:pl-24">
          <div>
            <h2 className="font-maghfirea text-[clamp(3.4rem,8.5vw,8.5rem)] leading-[0.9] tracking-[-0.01em]">
              <SplitLine text={t.nav.portfolio} />
            </h2>
            <p className="mt-5 max-w-md font-mono text-[10px] leading-relaxed tracking-[0.2em] text-theme-bg/80 uppercase lg:text-[11px]">
              {t.portfolioIntro}
            </p>
          </div>

          {/* Stacked, and the new one wipes in over the old. It must mount at once, not
              wait for the old one to leave: mounting after the modal would steal its layoutId. */}
          {wide && (
            <div className="relative z-20 grid w-full max-w-[900px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  className="[grid-area:1/1]"
                  initial={reduced ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0% round 12px)" }}
                  animate={reduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0% round 12px)" }}
                  exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.55 } }}
                  transition={{ duration: 0.8, ease: EASE_ENTER }}
                >
                  <PosterCard project={current} onOpen={setOpen} arriving={!choosing && current.path === cameFrom} />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        <ul className="relative z-20 flex w-full flex-col justify-center px-6 py-12 lg:w-[54%] lg:py-24 lg:pr-16 lg:pl-8 xl:pr-24">
          {PROJECTS.map((project, i) => (
            <motion.li
              key={project.id}
              initial={reduced ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.9, ease: EASE_ENTER, delay: wide ? i * 0.08 : 0 }}
              className={wide ? (i === 0 ? "border-t border-theme-bg/15" : "") : "mb-8"}
            >
              {!wide && <PosterCard project={project} onOpen={setOpen} parallax />}
              <IndexRow
                project={project}
                current={wide && current === project}
                counting={counting && current === project}
                onHighlight={highlight}
                onOpen={setOpen}
              />
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>{open && <ProjectModal key={open.id} project={open} onClose={handleClose} />}</AnimatePresence>
    </section>
  );
}
