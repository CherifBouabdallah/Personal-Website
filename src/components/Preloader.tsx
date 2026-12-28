import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../lib/motion";

/** Never keep a visitor waiting longer than this for the display font. */
const FONT_TIMEOUT_MS = 1500;
const FILL_MS = 350;
const CONTRACT_MS = 250;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Holds the page until the display font is in, so the big headlines never swap
 * fonts mid-animation. Nothing else is worth blocking on.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const { reduced } = useMotionPrefs();
  const [phase, setPhase] = useState<"loading" | "filling" | "contracting">("loading");

  useEffect(() => {
    let alive = true;
    (async () => {
      const font = document.fonts.load('1em "Maghfirea"').catch(() => {});
      await Promise.race([font, wait(FONT_TIMEOUT_MS)]);
      if (!reduced) {
        if (alive) setPhase("filling");
        await wait(FILL_MS);
        if (alive) setPhase("contracting");
        await wait(CONTRACT_MS);
      }
      if (alive) onDone();
    })();
    return () => {
      alive = false;
    };
  }, [onDone, reduced]);

  return (
    <motion.div
      role="status"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE_ENTER }}
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-theme-bg px-4 text-center font-mono uppercase select-none"
    >
      <p className="text-xs md:text-sm tracking-[0.45em] text-theme-text/80">Cherif Bouabdallah</p>
      <p className="mt-4 text-[9px] tracking-[0.2em] text-theme-text/60">loading ...</p>
      <div
        className="relative mt-6 h-px overflow-hidden bg-theme-text/10 transition-[width] ease-out"
        style={{ width: phase === "contracting" ? 24 : 160, transitionDuration: `${CONTRACT_MS}ms` }}
      >
        <motion.div
          className="absolute inset-0 origin-left bg-theme-text/70"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: phase === "loading" ? 0.9 : 1 }}
          transition={phase === "loading" ? { duration: FONT_TIMEOUT_MS / 1000, ease: "easeOut" } : { duration: FILL_MS / 1000, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
}
