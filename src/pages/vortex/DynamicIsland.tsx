import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMotionPrefs } from "../../lib/motion";
import type { Music } from "./music";

const BARS = 14;

/** Draws what's actually playing. Written straight to the DOM: React has no business at 60 fps. */
function Equalizer({ music, playing, bars, className }: { music: Music | null; playing: boolean; bars: number; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const spans = [...ref.current!.children] as HTMLElement[];
    if (!music || !playing) {
      spans.forEach((bar) => (bar.style.transform = "scaleY(0.12)"));
      return;
    }
    const levels = new Uint8Array(music.analyser.frequencyBinCount);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      music.analyser.getByteFrequencyData(levels);
      spans.forEach((bar, i) => {
        const level = levels[Math.floor((i / spans.length) * levels.length * 0.6)] / 255;
        bar.style.transform = `scaleY(${Math.max(0.12, level)})`;
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [music, playing]);

  return (
    <span ref={ref} aria-hidden className={`flex items-end ${className}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} className="h-full flex-1 origin-bottom bg-[var(--accent)]" style={{ transform: "scaleY(0.12)" }} />
      ))}
    </span>
  );
}

interface DynamicIslandProps {
  music: Music | null;
  playing: boolean;
  onToggle: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The notch: a pill that springs open into the music player. */
export default function DynamicIsland({ music, playing, onToggle, open, onOpenChange }: DynamicIslandProps) {
  const { reduced } = useMotionPrefs();
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.14 } };

  return (
    <motion.div
      className="absolute top-2 left-1/2 z-[900] -translate-x-1/2 overflow-hidden bg-black text-[13px]"
      initial={false}
      animate={open ? { width: 300, height: 116, borderRadius: 26 } : { width: 148, height: 30, borderRadius: 15 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 21 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div key="open" {...fade} className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-3">
              <button type="button" aria-label="Close player" onClick={() => onOpenChange(false)} className="cursor-pointer text-left">
                <span className="block font-bold">Calm Horizons</span>
                <span className="block text-xs text-[var(--paper)]/65">composed live, never twice the same</span>
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause" : "Play"}
                onClick={onToggle}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--paper)] text-black transition-transform active:scale-90"
              >
                <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 fill-current">
                  {playing ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M4 1.8v12.4L14 8z" />}
                </svg>
              </button>
            </div>
            <Equalizer music={music} playing={playing} bars={BARS * 2} className="h-7 gap-[3px]" />
          </motion.div>
        ) : (
          <motion.button
            key="closed"
            {...fade}
            type="button"
            onClick={() => onOpenChange(true)}
            className="flex h-full w-full cursor-pointer items-center justify-between px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {playing ? "Playing" : "Music"}
            <Equalizer music={music} playing={playing} bars={6} className="h-3 w-7 gap-[2px]" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
