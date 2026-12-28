import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_ENTER, useMotionPrefs } from "../../lib/motion";
import DynamicIsland from "./DynamicIsland";

const WALLPAPERS = [
  { id: "sunset", label: "Sunset", swatch: "bg-orange-600", background: "from-[#3b2318] via-[#1c120e] to-[#0c0807]" },
  { id: "lunar", label: "Lunar", swatch: "bg-stone-600", background: "from-[#1f2937] via-[#111827] to-[#030712]" },
  { id: "aurora", label: "Aurora", swatch: "bg-emerald-600", background: "from-[#064e3b] via-[#022c22] to-[#020617]" },
] as const;

const MENU = ["Engine", "Simulation", "Performance", "Logs"];

/** The current time. Checks every second, re-renders only when the minute changes. */
function useMinute() {
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60_000));
  useEffect(() => {
    const timer = setInterval(() => setMinute(Math.floor(Date.now() / 60_000)), 1000);
    return () => clearInterval(timer);
  }, []);
  return new Date(minute * 60_000);
}

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

function LockScreen({ now, onUnlock }: { now: Date; onUnlock: () => void }) {
  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6, ease: EASE_ENTER }}
      onClick={onUnlock}
      className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-between bg-black/40 p-4 backdrop-blur-md select-none sm:p-12"
    >
      <div className="flex w-full items-center justify-between text-xs font-semibold text-[#FDFBF7]/70">
        <div className="flex items-center gap-1.5">
          <svg aria-hidden className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.17 19.58 10.53 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" /></svg>
          Vortex LAN
        </div>
        <div className="flex items-center gap-2">
          87%
          <div className="flex h-3.5 w-6 items-center rounded-sm border border-[#FDFBF7]/50 p-px">
            <div className="h-full w-4/5 rounded-[1px] bg-[#FDFBF7]" />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 text-center sm:gap-4">
        <span className="text-[10px] font-semibold tracking-wider text-stone-300/80 uppercase sm:text-sm">{formatDate(now)}</span>
        <span className="text-4xl font-bold tracking-tight text-[#FDFBF7]/90 tabular-nums sm:text-8xl">{formatTime(now)}</span>
        <div className="mt-2 hidden items-center gap-3 rounded-2xl border border-[#FDFBF7]/10 bg-stone-900/60 px-4 py-2 text-xs font-bold sm:flex">
          <svg aria-hidden className="h-5 w-5 text-orange-400" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0-5c.55 0 1-.45 1-1V1c0-.55-.45-1-1-1s-1 .45-1 1v1c0 .55.45 1 1 1zm0 20c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1s1-.45 1-1v-1c0-.55-.45-1-1-1zm10-10c0-.55-.45-1-1-1h-1c-.55 0-1 .45-1 1s.45 1 1 1h1c.55 0 1-.45 1-1zM4 12c0-.55-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1h1c.55 0 1-.45 1-1zm14.36-6.95c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41l.71.71c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-.71-.71zm-12.02 12c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41l.71.71c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-.71-.71z" />
          </svg>
          <span className="text-[#FDFBF7]/80">Paris</span>
          <span className="h-3 w-px bg-[#FDFBF7]/20" />
          <span className="tracking-wide text-orange-400">24° Sunny</span>
        </div>
      </div>

      {/* The whole screen is clickable; this is the same action for keyboards. */}
      <button type="button" className="shimmer-text cursor-pointer text-sm font-bold tracking-widest uppercase sm:pb-4 sm:text-xl">
        Press to unlock
      </button>
    </motion.div>
  );
}

interface DesktopMockupProps {
  locked: boolean;
  onLockedChange: (locked: boolean) => void;
}

/** A small desktop OS in a window: lock screen, menu bar, Dynamic Island, wallpaper picker. */
export default function DesktopMockup({ locked, onLockedChange }: DesktopMockupProps) {
  const now = useMinute();
  const { reduced } = useMotionPrefs();
  const [wallpaper, setWallpaper] = useState<(typeof WALLPAPERS)[number]>(WALLPAPERS[0]);

  return (
    <section
      aria-label="Vortex OS demo"
      className="relative aspect-[3/4] w-full max-w-[1150px] overflow-hidden rounded-[28px] border-4 border-stone-800 bg-stone-950 shadow-2xl sm:aspect-[16/10] sm:rounded-[36px]"
    >
      {/* Gradients can't transition, so each wallpaper is a layer and they cross-fade. */}
      {WALLPAPERS.map(({ id, background }) => (
        <div
          key={id}
          className={`absolute inset-0 bg-gradient-to-tr transition-opacity duration-700 ${background} ${id === wallpaper.id ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20">
        <div className="pulse-breathe absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-purple-500 blur-[100px]" />
        <div className="pulse-breathe absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-orange-500 blur-[100px]" />
      </div>

      <AnimatePresence initial={false}>
        {locked && <LockScreen key="lock" now={now} onUnlock={() => onLockedChange(false)} />}
      </AnimatePresence>

      <div inert={locked} className="absolute inset-0 flex flex-col justify-between">
        <div className="z-10 flex h-8 w-full items-center justify-between border-b border-white/5 bg-black/40 px-6 text-[11px] font-medium text-stone-200 backdrop-blur-md select-none">
          <div className="flex items-center gap-4">
            <svg aria-hidden className="h-3.5 w-3.5 text-[#FDFBF7]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <span className="font-bold">Vortex OS</span>
            {MENU.map((item) => (
              <span key={item} className="hidden opacity-70 sm:inline">{item}</span>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <span className="font-semibold opacity-80">{formatTime(now)}</span>
            <button
              type="button"
              onClick={() => onLockedChange(true)}
              className="cursor-pointer rounded bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase transition hover:bg-white/20"
            >
              Lock
            </button>
          </div>
        </div>

        <div className="relative flex flex-1 flex-col items-center pt-8">
          <DynamicIsland active={!locked} reduced={reduced} />
          <p className="pointer-events-none absolute bottom-6 px-4 text-center font-mono text-[9px] tracking-widest text-[#FDFBF7]/60 uppercase select-none">
            Press the Dynamic Island notch to expand
          </p>
        </div>

        <div className="z-10 flex w-full justify-center px-4 pb-6">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-2.5 shadow-xl backdrop-blur-md">
            <span className="pr-1 font-mono text-[8px] font-semibold tracking-widest text-[#FDFBF7]/60 uppercase select-none">Wallpaper:</span>
            {WALLPAPERS.map((option) => {
              const active = option.id === wallpaper.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-label={option.label}
                  aria-pressed={active}
                  title={option.label}
                  onClick={() => setWallpaper(option)}
                  className={`relative flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-full border transition duration-300 before:absolute before:-inset-1 hover:scale-125 ${option.swatch} ${active ? "scale-110 border-[#FDFBF7]" : "border-white/10"}`}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#FDFBF7]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
