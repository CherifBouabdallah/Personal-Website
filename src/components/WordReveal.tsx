import { Fragment } from "react";
import { motion, type Variants } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../lib/motion";

const word: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_ENTER } },
};

interface WordRevealProps {
  /** `*...*` marks a passage set in serif italics. */
  text: string;
  delay?: number;
  className?: string;
}

/** A paragraph that fades in word by word when it scrolls into view. */
export default function WordReveal({ text, delay = 0, className }: WordRevealProps) {
  const { reduced } = useMotionPrefs();
  const passages = text.split("*").map((passage, i) => ({ passage, italic: i % 2 === 1 }));
  const italicClass = "font-serif italic text-theme-muted";

  if (reduced) {
    return (
      <p className={className}>
        {passages.map(({ passage, italic }, i) =>
          italic ? <span key={i} className={italicClass}>{passage}</span> : passage,
        )}
      </p>
    );
  }

  const words = passages.flatMap(({ passage, italic }) =>
    passage.split(" ").filter(Boolean).map((value) => ({ value, italic })),
  );

  return (
    <motion.p
      key={text} // replay when the language changes
      className={className}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.016, delayChildren: delay } } }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
    >
      {words.map(({ value, italic }, i) => (
        <Fragment key={i}>
          <motion.span variants={word} className={`inline-block ${italic ? italicClass : ""}`}>
            {value}
          </motion.span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </motion.p>
  );
}
