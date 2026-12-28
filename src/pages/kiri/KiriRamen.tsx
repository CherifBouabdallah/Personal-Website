import { useEffect, useRef, useState, type RefObject, type SyntheticEvent } from "react";
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import BackToPortfolioButton from "../../components/BackToPortfolioButton";
import type { ProjectPageProps } from "../../data/projects";
import { KIRI_FONTS, useRouteFonts } from "../../hooks/useRouteFonts";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import Menu from "./Menu";
import Reservation from "./Reservation";
import Steam from "./Steam";
import { INGREDIENTS, TESTIMONIALS } from "./data";
import "./kiri.css";

// Kiri Ramen is a fake product demo: its nav and CTA links stay animated but
// never leave the page. Only BackToPortfolioButton navigates for real.
const dead = (e: SyntheticEvent) => e.preventDefault();

/** How far the hero has scrolled, whether the page scrolls in the window or in the portfolio's preview box. */
function useHeroProgress(heroRef: RefObject<HTMLElement | null>, isPreview: boolean) {
  const boxRef = useRef<HTMLElement | null>(null);
  const [boxReady, setBoxReady] = useState(false);

  useEffect(() => {
    if (!isPreview) return;
    let el = heroRef.current?.parentElement ?? null;
    while (el && getComputedStyle(el).overflowY !== "auto") el = el.parentElement;
    boxRef.current = el;
    setBoxReady(el !== null);
  }, [heroRef, isPreview]);

  return useScroll({
    target: heroRef,
    container: boxReady ? boxRef : undefined,
    offset: ["start start", "end start"],
  }).scrollYProgress;
}

function Hero({ isPreview }: { isPreview: boolean }) {
  const { reduced } = useMotionPrefs();
  const heroRef = useRef<HTMLElement>(null);
  const progress = useHeroProgress(heroRef, isPreview);
  const imageY = useTransform(progress, [0, 1], [0, 60]);
  const textY = useTransform(progress, [0, 1], [0, -25]);

  return (
    <section ref={heroRef} className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden px-6 pt-32 pb-16 md:px-16 lg:px-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,90,50,0.06)_0%,transparent_60%)]" />

      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Parallax on the outer element, entrance on the inner one: both move y. */}
        <motion.div style={reduced ? undefined : { y: textY }} className="lg:col-span-7">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE_ENTER }}
          >
            <p className="mb-6 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.3em] text-kiri-accent uppercase">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-kiri-accent" />
              An intimate 8-seat ramen counter
            </p>
            <h1 className="mb-6 font-cabinet text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.98] font-extrabold tracking-tighter">
              Crafted in mist. <br />
              <span className="text-kiri-accent italic">Served in silence.</span>
            </h1>
            <p className="mb-8 max-w-[50ch] font-mono text-[11px] leading-relaxed tracking-wide text-kiri-muted md:text-[13px]">
              A sensory, contemplative culinary ritual. Broths simmered for 36 hours. Hand-folded rye noodles. Eaten in
              focused silence.
            </p>
            <div className="flex flex-col gap-4 font-mono text-[10px] font-bold tracking-widest sm:flex-row">
              <a
                href="#reserve"
                onClick={dead}
                className="group inline-flex items-center justify-between gap-4 rounded-full bg-kiri-clay px-6 py-3.5 shadow-md transition duration-300 hover:brightness-110 active:scale-[0.98]"
              >
                REQUEST A SEAT
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={10} aria-hidden />
                </span>
              </a>
              <a
                href="#menu"
                onClick={dead}
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3.5 transition-colors duration-300 hover:border-white/20 hover:bg-white/10"
              >
                EXPLORE MENU
              </a>
            </div>
          </motion.div>
        </motion.div>

        <motion.div style={reduced ? undefined : { y: imageY }} className="lg:col-span-5">
          <motion.figure
            initial={reduced ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, delay: 0.2, ease: EASE_ENTER }}
            className="mx-auto aspect-square w-full max-w-[420px] rounded-[2.5rem] border border-white/10 bg-white/5 p-2.5 shadow-2xl lg:mr-0"
          >
            <div className="group relative h-full w-full overflow-hidden rounded-[calc(2.5rem-0.625rem)]">
              <img
                src="/images/noodle-place/kiri_ramen_hero.webp"
                alt="Steaming bowl of tonkotsu ramen on a wooden counter"
                width={1024}
                height={1024}
                decoding="async"
                fetchPriority={isPreview ? undefined : "high"}
                className="h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
              />
              <Steam />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <figcaption className="absolute inset-x-6 bottom-6 flex items-end justify-between">
                <div>
                  <span className="font-mono text-[8px] tracking-[0.2em] text-kiri-accent uppercase">Signature</span>
                  <p className="font-cabinet text-xl leading-tight font-bold">Mugiwara Tonkotsu</p>
                </div>
                <span className="rounded-full bg-kiri-clay px-3 py-1 font-mono text-[11px] font-bold shadow">$22</span>
              </figcaption>
            </div>
          </motion.figure>
        </motion.div>
      </div>
    </section>
  );
}

const PHILOSOPHY =
  "Our counter operates as a sanctuary. As steam rises, conversation fades. We cook in mist, and we serve in absolute silence so that each ingredient can be fully tasted without the noise of the digital world.";

function ScrubbedWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, [0, ...range, 1], [0.14, 0.14, 1, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** The words come out of the mist one by one as the page scrolls. */
function ScrubbedText({ text, still, className }: { text: string; still: boolean; className: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 48%"] });
  if (still) return <p ref={ref} className={className}>{text}</p>;

  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <ScrubbedWord key={i} progress={scrollYProgress} range={[(i + 1) / (words.length + 7), (i + 6) / (words.length + 7)]}>
          {word}
        </ScrubbedWord>
      ))}
    </p>
  );
}

function Philosophy({ isPreview }: { isPreview: boolean }) {
  const { reduced } = useMotionPrefs();
  return (
    <section className="relative overflow-hidden border-t border-white/5 bg-[#0d0d0d] px-6 py-32 md:px-16 md:py-48 lg:px-24">
      <img
        src="/images/noodle-place/kiri_ramen_interior.webp"
        alt=""
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-15 grayscale"
      />
      <div className="relative mx-auto w-full max-w-[1440px]">
        <h2 className="font-mono text-[9px] tracking-[0.3em] text-kiri-accent uppercase">The sound of steam</h2>
        <ScrubbedText
          text={PHILOSOPHY}
          still={isPreview || reduced}
          className="mt-12 max-w-5xl font-cabinet text-3xl leading-[1.15] tracking-tight md:text-5xl lg:text-6xl"
        />
        <div className="mt-24 flex flex-wrap items-center gap-6 font-mono">
          <span className="text-[10px] tracking-wider text-kiri-muted">CO-FOUNDER KENSHIN & HEIRLOOM GRAINS</span>
          <span aria-hidden className="h-6 w-px bg-white/10" />
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 pr-4 text-[9px] tracking-wider uppercase">
            <span lang="ja" aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-kiri-accent">
              謙
            </span>
            Kenshin Sato
          </span>
        </div>
      </div>
    </section>
  );
}

/** Endless strip of ingredients: two identical halves, shifted by exactly one half. */
function Marquee() {
  return (
    <div aria-hidden className="overflow-hidden border-y border-white/5 bg-black/25 py-4 select-none">
      <div className="kiri-marquee flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex min-w-[100vw] shrink-0 justify-around">
            {INGREDIENTS.map((item) => (
              <span key={item} className="flex items-center gap-3 px-8 font-mono text-[10px] tracking-[0.25em] whitespace-nowrap text-kiri-paper/60 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-kiri-accent" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const ARROW =
  "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 text-kiri-paper/60 transition-colors hover:bg-white/5 hover:text-kiri-paper";

function Testimonials() {
  const { reduced } = useMotionPrefs();
  const [index, setIndex] = useState(0);
  const { quote, author, title } = TESTIMONIALS[index];
  const move = (step: number) => setIndex((i) => (i + step + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <section className="border-t border-white/5 px-6 py-24 text-center md:px-16 lg:px-24">
      <div className="mx-auto max-w-[800px]">
        <h2 className="mb-8 font-mono text-[8px] tracking-[0.3em] text-kiri-accent uppercase">Guest impressions</h2>

        <div aria-live="polite" className="flex min-h-[220px] items-center justify-center sm:min-h-[180px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={author}
              initial={reduced ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <blockquote className="font-cabinet text-xl leading-relaxed italic md:text-2xl">“{quote}”</blockquote>
              <figcaption className="mt-10 font-mono text-[9px] tracking-widest text-kiri-muted uppercase">
                <span className="font-bold text-kiri-paper">{author}</span> — {title}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-12 flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous" onClick={() => move(-1)} className={ARROW}>
            <ChevronLeft size={16} aria-hidden />
          </button>
          <span className="font-mono text-[9px] tracking-widest text-kiri-muted">
            0{index + 1} / 0{TESTIMONIALS.length}
          </span>
          <button type="button" aria-label="Next" onClick={() => move(1)} className={ARROW}>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}

const NAV_LINK = "text-kiri-paper/70 transition-colors hover:text-kiri-paper";

export default function KiriRamen({ isPreview = false }: ProjectPageProps) {
  useRouteFonts(KIRI_FONTS);

  return (
    <main data-morph={isPreview ? undefined : ""} className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#121212] text-kiri-paper selection:bg-kiri-clay selection:text-kiri-paper">
      {/* Film grain, on its own layer so the noise filter is drawn once and not on every paint. */}
      <div aria-hidden className={`kiri-grain ${isPreview ? "absolute" : "fixed"} pointer-events-none inset-0 z-50`} />

      {!isPreview && <BackToPortfolioButton />}

      <nav
        aria-label="Kiri"
        className="absolute top-6 left-1/2 z-40 flex w-[90%] max-w-[600px] -translate-x-1/2 items-center justify-between rounded-full border border-white/5 bg-white/2 px-6 py-3 backdrop-blur-md"
      >
        <span className="font-cabinet text-[12px] font-extrabold tracking-[0.25em] whitespace-nowrap uppercase">
          <span lang="ja">霧</span> <span className="text-kiri-accent">KIRI</span>
        </span>
        <div className="flex gap-4 font-mono text-[8px] tracking-[0.18em] whitespace-nowrap uppercase sm:gap-6">
          <a href="#menu" onClick={dead} className={NAV_LINK}>The menu</a>
          <a href="#ritual" onClick={dead} className={NAV_LINK}>The ritual</a>
          <a href="#reserve" onClick={dead} className="hidden font-bold text-kiri-accent transition-colors hover:text-kiri-paper sm:inline">
            Request seat
          </a>
        </div>
      </nav>

      <Hero isPreview={isPreview} />
      <Menu />
      <Philosophy isPreview={isPreview} />
      <Marquee />
      <Testimonials />
      <Reservation />

      <footer className="border-t border-white/5 bg-[#0a0a0a] py-12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-6 font-mono text-[9px] tracking-[0.2em] text-kiri-muted uppercase md:flex-row md:pl-24">
          <span>© {new Date().getFullYear()} KIRI RAMEN. Kyoto & Overseas.</span>
          <div className="flex gap-6">
            {["Menu", "Ritual", "Reservations"].map((item) => (
              <a key={item} href="#" onClick={dead} className="hover:text-kiri-paper">{item}</a>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
