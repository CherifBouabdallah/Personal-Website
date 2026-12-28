import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import { BOWLS, SIDES } from "./data";

/** A bowl rolls across the table: it turns exactly as far as it travels. */
const ROLL = {
  enter: (direction: number) => ({ x: `${direction * 110}%`, rotate: direction * 126, opacity: 0 }),
  rest: { x: "0%", rotate: 0, opacity: 1 },
  leave: (direction: number) => ({ x: `${direction * -110}%`, rotate: direction * -126, opacity: 0 }),
};

export default function Bowls() {
  const { reduced } = useMotionPrefs();
  const [[index, direction], setPick] = useState<[index: number, direction: number]>([0, 1]);
  const bowl = BOWLS[index];
  const pick = (next: number) => next !== index && setPick([next, next > index ? 1 : -1]);

  return (
    <motion.div animate={{ backgroundColor: bowl.room }} initial={false} transition={{ duration: reduced ? 0 : 0.9 }}>
      <div className="mx-auto grid max-w-[1700px] items-center gap-x-12 overflow-x-clip px-6 py-24 md:px-12 lg:min-h-screen lg:grid-cols-[1.15fr_1fr] lg:py-16">
        {/* The table */}
        <div className="relative mx-auto aspect-square w-full max-w-[min(760px,86vh)]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={bowl.id}
              src={bowl.photo}
              srcSet={`${bowl.photo.replace(".webp", "-640.webp")} 640w, ${bowl.photo} 1120w`}
              sizes="(min-width: 1024px) 760px, 90vw"
              alt={`${bowl.name}, from above`}
              width={1120}
              height={1120}
              loading="lazy"
              decoding="async"
              draggable={false}
              custom={direction}
              variants={ROLL}
              initial={reduced ? false : "enter"}
              animate="rest"
              exit={reduced ? undefined : "leave"}
              transition={{ duration: 1, ease: [0.65, 0, 0.2, 1], opacity: { duration: 0.35, delay: 0.1 } }}
              className="absolute inset-0 h-full w-full select-none"
            />
          </AnimatePresence>
        </div>

        <div className="mt-10 lg:mt-0">
          <h2 className="sr-only">The bowls</h2>
          <div role="group" aria-label="Choose a bowl" className="flex flex-col items-start">
            {BOWLS.map(({ id, name, jpName }, i) => (
              <button
                key={id}
                type="button"
                aria-pressed={i === index}
                onClick={() => pick(i)}
                className={`group flex cursor-pointer items-baseline gap-4 text-left font-cabinet text-[clamp(2.4rem,5.2vw,5.6rem)] leading-[1.04] font-extrabold tracking-tight transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kiri-accent ${
                  i === index ? "text-kiri-paper" : "text-kiri-paper/45 hover:text-kiri-paper/75"
                }`}
              >
                {name}
                <span lang="ja" className={`text-base font-normal tracking-normal transition-opacity duration-500 ${i === index ? "text-kiri-accent" : "opacity-0"}`}>
                  {jpName}
                </span>
              </button>
            ))}
          </div>

          <div aria-live="polite" className="mt-10 min-h-[24rem] max-w-xl">
            <motion.div
              key={bowl.id}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_ENTER, delay: 0.25 }}
            >
              <p className="text-lg leading-relaxed text-kiri-paper/85">{bowl.description}</p>
              <dl className="mt-8 border-t border-kiri-paper/15">
                {bowl.layers.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_1fr] border-b border-kiri-paper/15 py-3 text-[15px]">
                    <dt className="text-kiri-muted">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 font-cabinet text-3xl font-bold text-kiri-accent">{bowl.price}</p>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1700px] px-6 pb-28 md:px-12">
        <h2 className="font-cabinet text-3xl font-bold">On the side</h2>
        <ul className="mt-6 grid border-t border-kiri-paper/15 md:grid-cols-2 md:gap-x-12">
          {SIDES.map(({ name, price, description }) => (
            <li key={name} className="flex items-baseline justify-between gap-6 border-b border-kiri-paper/15 py-5">
              <div>
                <h3 className="font-cabinet text-xl font-bold">{name}</h3>
                <p className="mt-1 text-[15px] text-kiri-muted">{description}</p>
              </div>
              <span className="font-cabinet text-xl font-bold text-kiri-accent">{price}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
