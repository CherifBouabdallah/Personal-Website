import { useCallback, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ProjectModal from "../components/ProjectModal";
import SplitLine from "../components/SplitLine";
import { PROJECTS, type Project } from "../data/projects";
import { useLanguage } from "../lib/language";
import { SPRING_MORPH, useMotionPrefs } from "../lib/motion";

/** A plain click opens the preview; ctrl/cmd/middle click still opens the page in a new tab. */
const isPlainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

interface IndexRowProps {
  project: Project;
  highlighted: boolean;
  onHighlight: (project: Project) => void;
  onOpen: (project: Project) => void;
}

function IndexRow({ project, highlighted, onHighlight, onOpen }: IndexRowProps) {
  const { t } = useLanguage();
  // Fetch the page's code on the first sign of interest, so the click feels instant.
  const handleInterest = () => {
    project.Page.preload();
    onHighlight(project);
  };

  return (
    <li>
      <a
        href={project.path}
        aria-haspopup="dialog"
        onPointerEnter={handleInterest}
        onFocus={handleInterest}
        onClick={(e) => {
          if (!isPlainClick(e)) return;
          e.preventDefault();
          onOpen(project);
        }}
        className={`group grid grid-cols-[2.5rem_1fr] items-baseline gap-3 border-b border-theme-bg/15 py-6 transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-theme-bg md:grid-cols-[3.5rem_1fr_auto] md:gap-8 md:py-7 ${
          highlighted ? "bg-theme-bg/[0.04]" : ""
        }`}
      >
        <span aria-hidden className="font-mono text-[11px] tracking-[0.2em] text-theme-bg/75">{project.number}</span>
        <h3 className="font-maghfirea text-[clamp(1.5rem,4.2vw,3rem)] leading-none tracking-tight transition-transform duration-500 ease-out group-hover:translate-x-2">
          {project.title}
        </h3>
        <span className="col-span-2 font-mono text-[9px] tracking-[0.25em] whitespace-nowrap text-theme-bg/75 uppercase md:col-span-1 md:text-right">
          {t.categories[project.category]}
        </span>
      </a>
    </li>
  );
}

/**
 * The screenshot beside the index; it grows into the modal on click. Mouse only:
 * the row it belongs to is the real link, for keyboards and screen readers.
 */
function PosterCard({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }) {
  const { t } = useLanguage();
  const { transition } = useMotionPrefs();

  return (
    <motion.div
      aria-hidden
      layoutId={project.id}
      onClick={() => onOpen(project)}
      transition={transition(SPRING_MORPH)}
      whileHover={{ scale: 1.015 }}
      className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden border border-theme-text/10 select-none"
      style={{ backgroundColor: project.background, borderRadius: 20 }}
    >
      <img src={project.poster} alt="" width={640} height={400} decoding="async" className="h-full w-full object-cover object-top" />
      <div className="absolute inset-0 flex items-center justify-center transition-colors duration-300 group-hover:bg-black/20">
        <span className="flex scale-90 items-center gap-2 rounded-full border border-white/15 bg-black/80 px-5 py-2.5 font-mono text-[9px] tracking-[0.25em] text-theme-text uppercase opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100">
          <ArrowRight size={10} strokeWidth={2.5} />
          {t.openProject}
        </span>
      </div>
    </motion.div>
  );
}

export default function Portfolio() {
  const { t } = useLanguage();
  const [highlighted, setHighlighted] = useState<Project | null>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const handleClose = useCallback(() => setOpen(null), []);

  return (
    <section id="portfolio" className="relative w-full overflow-x-clip bg-theme-text text-theme-bg">
      <div className="flex w-full flex-col md:flex-row">
        {/* Masthead */}
        <div className="flex w-full flex-col items-center justify-center border-b border-theme-bg/15 px-6 py-16 md:sticky md:top-0 md:h-screen md:w-[36%] md:border-r md:border-b-0 md:py-0">
          <h2 className="text-center font-maghfirea text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.95]">
            <SplitLine text={t.nav.portfolio} />
          </h2>
          <p className="mt-6 max-w-sm px-6 text-center font-mono text-[9px] leading-relaxed tracking-[0.25em] text-theme-bg/75 uppercase md:text-[11px]">
            {t.portfolioIntro}
          </p>
        </div>

        {/* Numbered index, with the highlighted project's screenshot in the margin.
            The highlight clears when the mouse leaves the whole block, not the row,
            so it survives the trip across to the screenshot. */}
        <div className="w-full px-6 py-16 md:w-[64%] md:px-12 md:py-24 lg:px-16">
          <div
            onPointerLeave={(e) => e.pointerType === "mouse" && !open && setHighlighted(null)}
            className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1fr_300px] md:gap-14"
          >
            <ul className="flex flex-col border-t border-theme-bg/15">
              {PROJECTS.map((project) => (
                <IndexRow
                  key={project.id}
                  project={project}
                  highlighted={highlighted === project}
                  onHighlight={setHighlighted}
                  onOpen={setOpen}
                />
              ))}
            </ul>

            {/* Stacked, so they cross-fade. The new one must mount at once, not wait for
                the old one to leave: mounting after the modal would steal its layoutId. */}
            <div className="sticky top-32 hidden md:grid">
              <AnimatePresence initial={false}>
                <motion.div
                  key={highlighted?.id ?? "empty"}
                  className="[grid-area:1/1]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  {highlighted ? (
                    <PosterCard project={highlighted} onOpen={setOpen} />
                  ) : (
                    <div className="flex aspect-[16/10] w-full items-center justify-center border border-theme-bg/15 font-mono text-[9px] tracking-[0.3em] text-theme-bg/75 uppercase">
                      {t.contents}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>{open && <ProjectModal key={open.id} project={open} onClose={handleClose} />}</AnimatePresence>
    </section>
  );
}
