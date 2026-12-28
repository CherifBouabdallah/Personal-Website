import { useRef, useState } from "react";
import { motion, useTransform } from "framer-motion";
import BackToPortfolioButton from "../../components/BackToPortfolioButton";
import type { ProjectPageProps } from "../../data/projects";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import { ScrollBox, useBoxScroll, useBoxScrollTo } from "../../lib/scrollBox";
import Desktop from "./Desktop";
import Field, { type FieldLook } from "./Field";
import "./vortex.css";

const LOOK: FieldLook = { background: [0.078, 0.071, 0.071], cool: [0.93, 0.9, 0.85], hot: [1, 0.42, 0.07] };

const NOTES = [
  { title: "The whirlpool", text: "Up to 40,000 streaks of light. None is simulated: each one's place is a formula of time, worked out on the graphics card. The outer water hears late that the center moved, and that delay is what bends it." },
  { title: "The music", text: "There is no audio file. Oscillators and filters play four slow chords, and chance picks the notes that fall on them." },
  { title: "The springs", text: "The curve on screen and the block that flies are the same equation. Tune it, then click the line of code to take it with you." },
  { title: "The goo", text: "Six circles, one blur, and a contrast so steep that only what touches survives." },
];

function Hero({ onEnter }: { onEnter: () => void }) {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLElement>(null);
  const progress = useBoxScroll(ref, ["start start", "end start"]);
  const sink = useTransform(progress, [0, 1], ["0%", "38%"]);

  return (
    <section ref={ref} className="@container relative flex h-(--screen) min-h-[34rem] flex-col justify-end overflow-hidden">
      <Field look={LOOK} count={22_000} at={[0, 0.3]} scale={1.05} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--ink)] to-transparent" />

      <div className="relative px-5 md:px-10">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE_ENTER, delay: 0.7 }}
          className="relative z-10 flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between"
        >
          <p className="max-w-md text-lg leading-relaxed">
            A small operating system that lives in this page. Drag its windows, bend its springs, play its music. Everything on it works.
          </p>
          <button
            type="button"
            onClick={onEnter}
            className="cursor-pointer bg-[var(--paper)] px-8 py-4 text-lg font-bold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--accent)] active:translate-y-px"
          >
            Switch it on
          </button>
        </motion.div>

        <motion.h1
          style={reduced ? undefined : { y: sink }}
          className="pointer-events-none mt-4 -mb-[0.13em] text-center font-[family-name:var(--display)] text-[clamp(6rem,31cqw,40rem)] whitespace-nowrap leading-[0.8] font-extrabold tracking-[-0.06em]"
        >
          {[..."Vortex"].map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden
              className="inline-block"
              initial={reduced ? false : { y: "110%", rotate: 14 }}
              animate={{ y: "0%", rotate: 0 }}
              transition={{ duration: 1.3, ease: EASE_ENTER, delay: 0.15 + i * 0.06 }}
            >
              {letter}
            </motion.span>
          ))}
          <span className="sr-only">Vortex</span>
        </motion.h1>
      </div>
    </section>
  );
}

function Page({ isPreview }: { isPreview: boolean }) {
  // The portfolio preview opens straight on the desktop: there's no time to find the lock.
  const [locked, setLocked] = useState(!isPreview);
  const desktopRef = useRef<HTMLElement>(null);
  const scrollTo = useBoxScrollTo();

  return (
    <>
      <Hero
        onEnter={() => {
          scrollTo(desktopRef.current);
          setTimeout(() => setLocked(false), 900);
        }}
      />
      <Desktop desktopRef={desktopRef} locked={locked} onLockedChange={setLocked} />

      <section className="px-5 py-28 md:px-10 md:py-40">
        <h2 className="font-[family-name:var(--display)] text-[clamp(2.6rem,7vw,7rem)] leading-[0.92] font-extrabold tracking-[-0.045em]">How it runs</h2>
        <dl className="mt-14 border-t border-[var(--paper)]/20">
          {NOTES.map(({ title, text }) => (
            <div key={title} className="grid gap-3 border-b border-[var(--paper)]/20 py-8 md:grid-cols-[1fr_1.4fr] md:gap-12">
              <dt className="font-[family-name:var(--display)] text-3xl font-bold tracking-tight">{title}</dt>
              <dd className="max-w-[62ch] text-lg leading-relaxed text-[var(--paper)]/80">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="border-t border-[var(--paper)]/20 px-5 py-9 pr-20 text-[15px] text-[var(--paper)]/70 md:px-10">
        © {new Date().getFullYear()} Cherif Bouabdallah
      </footer>
    </>
  );
}

export default function Vortex({ isPreview = false }: ProjectPageProps) {
  const pageRef = useRef<HTMLElement>(null);
  return (
    <main ref={pageRef} data-morph={isPreview ? undefined : ""} className="vortex relative min-h-screen w-full overflow-x-clip selection:bg-[var(--accent)] selection:text-black">
      {!isPreview && <BackToPortfolioButton />}
      <ScrollBox isPreview={isPreview} pageRef={pageRef}>
        <Page isPreview={isPreview} />
      </ScrollBox>
    </main>
  );
}
