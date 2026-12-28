import { useRef, type RefObject } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import BackToPortfolioButton from "../../components/BackToPortfolioButton";
import type { ProjectPageProps } from "../../data/projects";
import { useHostedFont } from "../../hooks/useFonts";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import { ScrollBox, useBoxScroll, useBoxScrollTo } from "../../lib/scrollBox";
import Bowls from "./Bowls";
import Hours from "./Hours";
import Mist from "./Mist";
import Reservation from "./Reservation";
import { BOWLS, HOUSE_RULES, PHILOSOPHY } from "./data";

// Fontshare only returns the first family of a request: one family per URL.
const FONT = "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&display=swap";

interface Places {
  bowls: RefObject<HTMLElement | null>;
  counter: RefObject<HTMLElement | null>;
  reserve: RefObject<HTMLElement | null>;
}

function Nav({ places }: { places: Places }) {
  const scrollTo = useBoxScrollTo();
  const link = "cursor-pointer py-2 transition-colors hover:text-kiri-accent";
  return (
    <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 md:px-12 md:py-7">
      <span className="font-cabinet text-2xl font-extrabold tracking-tight">
        Kiri <span lang="ja" className="text-xl font-normal text-kiri-accent">霧</span>
      </span>
      <nav aria-label="Kiri" className="flex gap-6 text-[15px] font-medium md:gap-10">
        <button type="button" className={link} onClick={() => scrollTo(places.bowls.current)}>Bowls</button>
        <button type="button" className={`${link} hidden sm:block`} onClick={() => scrollTo(places.counter.current)}>The counter</button>
        <button type="button" className={link} onClick={() => scrollTo(places.reserve.current)}>Reserve</button>
      </nav>
    </header>
  );
}

function Hero({ places }: { places: Places }) {
  const { reduced } = useMotionPrefs();
  const scrollTo = useBoxScrollTo();
  const ref = useRef<HTMLElement>(null);
  const progress = useBoxScroll(ref, ["start start", "end start"]);
  const turn = useTransform(progress, [0, 1], [0, 80]);
  const fall = useTransform(progress, [0, 1], ["0%", "22%"]);
  const rise = (delay: number) => ({
    initial: reduced ? (false as const) : { y: "105%" },
    animate: { y: "0%" },
    transition: { duration: 1.3, ease: EASE_ENTER, delay },
  });

  return (
    <section ref={ref} className="relative flex h-(--screen) max-h-[1100px] min-h-[600px] items-end overflow-hidden">
      {/* The bowl turns as the page scrolls. Entrance and scroll live on separate elements: both rotate. */}
      <motion.div
        style={reduced ? undefined : { rotate: turn, y: fall }}
        className="absolute top-[3%] right-[-32%] aspect-square w-[128vw] sm:right-[-14%] sm:w-[88vw] lg:top-1/2 lg:right-[-5vw] lg:-mt-[31vw] lg:w-[62vw]"
      >
        <motion.img
          src={BOWLS[0].photo}
          srcSet={`${BOWLS[0].photo.replace(".webp", "-640.webp")} 640w, ${BOWLS[0].photo} 1120w`}
          sizes="(min-width: 1024px) 62vw, 128vw"
          alt="Kuro Shoyu ramen from above: fanned duck breast, a soft egg, spring onion, black broth"
          width={1120}
          height={1120}
          fetchPriority="high"
          initial={reduced ? false : { rotate: -50, scale: 1.18, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 2.4, ease: EASE_ENTER }}
          className="h-full w-full"
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#110F0D] via-[#110F0D]/25 to-transparent lg:bg-gradient-to-r lg:from-[#110F0D]/90 lg:via-[#110F0D]/20" />

      <Mist />

      <div className="relative z-10 mx-auto w-full max-w-[1700px] px-6 pb-12 md:px-12 md:pb-16">
        <h1 className="font-cabinet text-[clamp(3.1rem,10.2vw,12rem)] leading-[0.88] font-extrabold tracking-[-0.045em]">
          {["Crafted in mist.", "Served in silence."].map((line, i) => (
            <span key={line} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
              <motion.span {...rise(0.35 + i * 0.12)} className={`block ${i ? "text-kiri-accent" : ""}`}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="mt-8 flex flex-col gap-6 md:flex-row md:items-center md:gap-14"
        >
          <p className="max-w-md text-lg leading-relaxed">
            An eight-seat ramen counter. Broth simmered for thirty-six hours, rye noodles folded by hand.
          </p>
          <button
            type="button"
            onClick={() => scrollTo(places.reserve.current)}
            className="self-start bg-kiri-clay px-8 py-4 font-cabinet text-lg font-bold transition duration-200 hover:brightness-110 active:translate-y-px"
          >
            Reserve a seat
          </button>
        </motion.div>
      </div>
    </section>
  );
}

function ScrubbedWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  // 0 and 1 are spelled out: the browser runs this itself, and invents missing ends.
  const opacity = useTransform(progress, [0, ...range, 1], [0.14, 0.14, 1, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** The words come out of the mist one by one as the page scrolls. */
function Philosophy() {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLParagraphElement>(null);
  const progress = useBoxScroll(ref, ["start 85%", "end 45%"]);
  const words = PHILOSOPHY.split(" ");

  return (
    <section className="bg-[#0B0A09] px-6 py-32 md:px-12 md:py-48">
      <div className="mx-auto max-w-[1700px]">
        <p ref={ref} className="max-w-[22ch] font-cabinet text-[clamp(2.1rem,5.6vw,6.2rem)] leading-[1.04] font-bold tracking-[-0.03em] md:max-w-[25ch]">
          {reduced
            ? PHILOSOPHY
            : words.map((word, i) => (
                <ScrubbedWord key={i} progress={progress} range={[(i + 1) / (words.length + 7), (i + 6) / (words.length + 7)]}>
                  {word}
                </ScrubbedWord>
              ))}
        </p>
        <ol className="mt-28 grid gap-10 border-t border-kiri-paper/15 pt-8 md:grid-cols-3">
          {HOUSE_RULES.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-cabinet text-2xl font-bold">{title}</h3>
              <p className="mt-2 max-w-[34ch] leading-relaxed text-kiri-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function KiriRamen({ isPreview = false }: ProjectPageProps) {
  useHostedFont(FONT);
  const pageRef = useRef<HTMLElement>(null);
  const bowls = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const reserve = useRef<HTMLElement>(null);
  const places: Places = { bowls, counter, reserve };

  return (
    <main
      ref={pageRef}
      data-morph={isPreview ? undefined : ""}
      className="relative min-h-screen w-full overflow-x-clip bg-[#110F0D] font-cabinet font-medium text-kiri-paper selection:bg-kiri-clay selection:text-kiri-paper"
    >
      {!isPreview && <BackToPortfolioButton />}
      <ScrollBox isPreview={isPreview} pageRef={pageRef}>
        <Nav places={places} />
        <Hero places={places} />
        <div ref={bowls}><Bowls /></div>
        <div ref={counter}><Hours /></div>
        <Philosophy />

        <section ref={reserve} className="px-6 py-24 md:px-12 md:py-36">
          <div className="mx-auto max-w-[1100px]">
            <h2 className="mb-14 font-cabinet text-[clamp(2.8rem,7vw,7rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">Take a seat</h2>
            <Reservation />
          </div>
        </section>

        <footer className="overflow-hidden border-t border-kiri-paper/15 px-6 py-10 md:px-12">
          <div className="mx-auto flex max-w-[1700px] flex-col gap-3 pr-16 text-[15px] text-kiri-muted sm:flex-row sm:justify-between">
            <span>© {new Date().getFullYear()} Kiri Ramen</span>
            <span>A design study by Cherif Bouabdallah</span>
          </div>
        </footer>
      </ScrollBox>
    </main>
  );
}
