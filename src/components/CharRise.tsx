import { Fragment } from "react";
import { motion } from "framer-motion";
import { EASE_ENTER_CHAR, useMotionPrefs } from "../lib/motion";

interface CharRiseProps {
  text: string;
  /** How far below its line each character starts, in px. */
  distance?: number;
  stagger?: number;
}

/** Characters rise into place out of a blur, one after the other. */
export default function CharRise({ text, distance = 35, stagger = 0.05 }: CharRiseProps) {
  const { reduced } = useMotionPrefs();
  if (reduced) return <span>{text}</span>;

  const words = text.split(" ");
  let index = 0;

  return (
    <>
      <span aria-hidden>
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((char, c) => (
                <span key={c} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                  <motion.span
                    className="inline-block"
                    initial={{ opacity: 0, y: distance, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 1, ease: EASE_ENTER_CHAR, delay: index++ * stagger }}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </span>
            {w < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
