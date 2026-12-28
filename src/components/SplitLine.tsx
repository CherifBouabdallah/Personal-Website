import { Fragment, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { EASE_STRIKE, useMotionPrefs } from "../lib/motion";

interface SplitLineProps {
  text: string;
  /** Hold the reveal until this is true (e.g. until the page's fonts are in). */
  ready?: boolean;
  /** False renders plain text, for previews that shouldn't move. */
  animate?: boolean;
  stagger?: number;
  /** How far above its line each word starts, in px. */
  distance?: number;
}

/**
 * "Plate strike" headline: words drop in from above and overshoot slightly, like
 * a letterpress plate hitting paper. Screen readers get the text once, whole.
 */
export default function SplitLine({ text, ready = true, animate = true, stagger = 0.05, distance = 28 }: SplitLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const { reduced } = useMotionPrefs();

  if (reduced || !animate) return <span>{text}</span>;

  const words = text.split(" ");
  const shown = ready && inView;

  return (
    <span ref={ref}>
      <span aria-hidden>
        {words.map((word, i) => (
          <Fragment key={i}>
            {/* The padding keeps descenders and tight last letters inside the clip; the margin gives the space back. */}
            <span className="inline-block overflow-hidden align-top -mx-[0.1em] -my-[0.2em] px-[0.1em] py-[0.2em]">
              <motion.span
                className="inline-block"
                initial={{ y: -distance, opacity: 0 }}
                animate={shown ? { y: 0, opacity: 1 } : { y: -distance, opacity: 0 }}
                transition={{ duration: 0.85, ease: EASE_STRIKE, delay: i * stagger, opacity: { duration: 0.4, delay: i * stagger } }}
              >
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
