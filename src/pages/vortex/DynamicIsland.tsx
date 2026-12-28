import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TABS = [
  { id: "music", label: "🎵 PLAYER" },
  { id: "system", label: "📊 SYSTEM" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const CAPTION = "font-mono text-[7.5px] tracking-wider text-[#FDFBF7]/60 uppercase";

function Player({ playing, onToggle, progress, onSeek }: {
  playing: boolean;
  onToggle: () => void;
  progress: number;
  onSeek: (percent: number) => void;
}) {
  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    onSeek(Math.round(((e.clientX - left) / width) * 100));
  };

  return (
    <div className="flex w-full items-center justify-between gap-4 text-left">
      {/* The record turns while the music plays, and stops where it is. */}
      <div
        className="relative flex h-12 w-12 shrink-0 animate-[spin_8s_linear_infinite] items-center justify-center overflow-hidden rounded-full border border-white/10 bg-stone-900 shadow-inner"
        style={{ animationPlayState: playing ? "running" : "paused" }}
      >
        <div className="z-10 flex h-4 w-4 items-center justify-center rounded-full border border-black bg-orange-500">
          <div className="h-1 w-1 rounded-full bg-black" />
        </div>
        <div className="absolute inset-0 bg-[conic-gradient(from_40deg,transparent_0_10%,rgba(255,255,255,0.12)_14%,transparent_20%_60%,rgba(255,255,255,0.12)_64%,transparent_70%)]" />
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between select-none">
          <span className="text-[10px] font-bold">Calm Horizons</span>
          <span className="font-mono text-[8px] text-[#FDFBF7]/60">Vortex</span>
        </div>
        <div onClick={seek} className="relative h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-orange-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <button
        type="button"
        aria-label={playing ? "Pause" : "Play"}
        onClick={onToggle}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#FDFBF7]/5 text-[10px] transition hover:bg-[#FDFBF7]/15 active:scale-90"
      >
        {playing ? "⏸" : "▶"}
      </button>
    </div>
  );
}

function Gauge({ caption, value, unit, percent, tone }: {
  caption: string;
  value: string;
  unit: string;
  percent: number;
  tone: "orange" | "plain";
}) {
  return (
    <div className="flex flex-col justify-center gap-1">
      <span className={CAPTION}>{caption}</span>
      <div className="flex items-baseline gap-1.5">
        <span className={`font-mono text-sm font-bold ${tone === "orange" ? "text-orange-500" : "text-[#FDFBF7]/90"}`}>{value}</span>
        <span className="text-[8px] font-semibold text-[#FDFBF7]/60">{unit}</span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${tone === "orange" ? "bg-orange-500" : "bg-[#FDFBF7]/40"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/** Made-up numbers that wander every two seconds while they're on screen. */
function SystemLoad() {
  const [{ cpu, memory }, setLoad] = useState({ cpu: 12, memory: 7.4 });

  useEffect(() => {
    const timer = setInterval(() => {
      setLoad({ cpu: Math.floor(Math.random() * 15) + 5, memory: 7.1 + Math.random() * 0.4 });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid w-full grid-cols-2 gap-4 text-left">
      <Gauge caption="Vortex process" value={`${cpu}%`} unit="CPU LOAD" percent={cpu * 4} tone="orange" />
      <div className="border-l border-white/5 pl-4">
        <Gauge caption="Memory alloc" value={`${memory.toFixed(1)} GB`} unit="RAM USED" percent={(memory / 16) * 100} tone="plain" />
      </div>
    </div>
  );
}

function Collapsed({ playing }: { playing: boolean }) {
  return (
    <span className="flex h-full w-full items-center justify-between px-3 font-mono text-[9px]">
      <span className="flex items-center gap-1.5 font-bold tracking-widest text-orange-500">
        <span className="pulse-breathe h-1.5 w-1.5 rounded-full bg-orange-500" />
        VORTEX
      </span>
      <span className="flex items-center gap-1 text-[#FDFBF7]/60">
        {playing && (
          <span aria-hidden className="flex h-2 items-end gap-px">
            <span className="h-full w-[1.5px] animate-[pulse_0.4s_infinite] bg-orange-500" />
            <span className="h-3/5 w-[1.5px] animate-[pulse_0.6s_infinite_0.1s] bg-orange-500" />
            <span className="h-4/5 w-[1.5px] animate-[pulse_0.5s_infinite_0.2s] bg-orange-500" />
          </span>
        )}
        {playing ? "ON" : "OFF"}
      </span>
    </span>
  );
}

const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } as const;

/** The notch: a pill that springs open into a music player and a system monitor. */
export default function DynamicIsland({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<Tab>("music");
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(35);

  useEffect(() => {
    if (!active || !playing) return;
    const timer = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 1)), 1000);
    return () => clearInterval(timer);
  }, [active, playing]);

  return (
    <motion.div
      className="relative z-30 max-w-[calc(100%-2rem)] overflow-hidden border border-white/10 bg-black/95 text-stone-100 shadow-2xl"
      initial={false}
      animate={expanded ? { width: 320, height: 168, borderRadius: 28 } : { width: 130, height: 28, borderRadius: 18 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 18 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!expanded ? (
          <motion.button
            key="collapsed"
            {...FADE}
            transition={{ duration: 0.15 }}
            type="button"
            aria-expanded={false}
            onClick={() => setExpanded(true)}
            className="h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/60"
          >
            <Collapsed playing={playing} />
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            {...FADE}
            transition={{ duration: 0.2, delay: 0.05 }}
            className="flex h-full w-full flex-col justify-between p-4"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2 font-mono text-[9px] select-none">
              <div className="flex gap-2">
                {TABS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={tab === id}
                    onClick={() => setTab(id)}
                    className={`cursor-pointer rounded px-2 py-0.5 tracking-wider transition-colors ${tab === id ? "bg-white/10 font-bold text-white" : "text-white/60 hover:text-white/80"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setExpanded(false)} className="cursor-pointer text-white/60 hover:text-white">
                [close]
              </button>
            </div>

            <div className="mt-2.5 flex min-h-[50px] flex-1 items-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={tab} {...FADE} transition={{ duration: 0.15 }} className="w-full">
                  {tab === "music" ? (
                    <Player playing={playing} onToggle={() => setPlaying(!playing)} progress={progress} onSeek={setProgress} />
                  ) : (
                    <SystemLoad />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
