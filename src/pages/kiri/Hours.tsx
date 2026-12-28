import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useTransform } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import { useBoxScroll } from "../../lib/scrollBox";
import { HOURS } from "./data";

const TOTAL = 36;

/** Thirty-six hours of broth in three screens of scrolling. */
export default function Hours() {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLElement>(null);
  const progress = useBoxScroll(ref, ["start start", "end end"]);
  const [hour, setHour] = useState(0);
  // The last stretch holds on 36, so it can be read.
  useMotionValueEvent(progress, "change", (p) => setHour(Math.min(TOTAL, Math.round((p / 0.9) * TOTAL))));
  const zoom = useTransform(progress, [0, 1], [1.02, 1.22]);
  const step = HOURS.filter(({ from }) => hour >= from).at(-1) ?? HOURS[0];

  return (
    <section ref={ref} className="relative h-[calc(var(--screen)*3.4)] bg-[#0B0A09]" aria-label="How the broth is made">
      <div className="sticky top-0 flex h-(--screen) items-end overflow-hidden">
        <motion.img
          src="/images/noodle-place/kiri_ramen_interior.webp"
          alt="The counter: four stools, bowls set out, a cook working in the steam"
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          style={reduced ? undefined : { scale: zoom }}
          className="absolute inset-0 h-full w-full origin-[70%_40%] object-cover object-[60%_42%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/45 to-transparent" />

        <div className="relative mx-auto grid w-full max-w-[1700px] items-end gap-6 px-6 pb-16 md:grid-cols-[auto_1fr] md:gap-14 md:px-12 md:pb-20">
          <p className="font-cabinet leading-[0.78] font-extrabold tracking-tighter tabular-nums">
            <span className="inline-block min-w-[1.12em] text-[clamp(8rem,27vw,26rem)]">{String(hour).padStart(2, "0")}</span>
            <span className="ml-2 text-2xl font-bold tracking-normal md:text-4xl">hours</span>
          </p>
          <div className="min-h-[7.5rem] max-w-lg md:pb-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={step.from}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_ENTER }}
                className="text-xl leading-snug md:text-3xl"
              >
                {step.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <motion.div aria-hidden style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-1 origin-left bg-kiri-accent" />
      </div>
    </section>
  );
}
