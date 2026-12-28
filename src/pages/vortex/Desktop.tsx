import { useEffect, useLayoutEffect, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Dock from "./Dock";
import DynamicIsland from "./DynamicIsland";
import Field, { type FieldLook } from "./Field";
import Window from "./Window";
import Goo from "./apps/Goo";
import Monitor from "./apps/Monitor";
import Springs from "./apps/Springs";
import Terminal from "./apps/Terminal";
import { createMusic, type Music } from "./music";

const WALLPAPERS: { id: string; swatch: string; look: FieldLook }[] = [
  { id: "ember", swatch: "#f97316", look: { background: [0.075, 0.05, 0.04], cool: [0.95, 0.78, 0.6], hot: [1, 0.4, 0.06] } },
  { id: "moon", swatch: "#cbd5e1", look: { background: [0.045, 0.055, 0.075], cool: [0.5, 0.6, 0.78], hot: [0.95, 0.97, 1] } },
  { id: "moss", swatch: "#4ade80", look: { background: [0.025, 0.07, 0.05], cool: [0.35, 0.72, 0.5], hot: [0.9, 1, 0.55] } },
];

type AppId = "springs" | "goo" | "monitor" | "terminal";
const APPS: { id: AppId; title: string; width: number; left: number; top: number; icon: ReactNode }[] = [
  { id: "springs", title: "Springs", width: 400, left: 4, top: 12, icon: <path d="M3 20h18M3 14c3 0 3-10 6-10s3 12 6 12 3-5 6-5" /> },
  { id: "goo", title: "Goo", width: 400, left: 58, top: 9, icon: <path d="M9 4a5 5 0 1 0 4 8c2-1 3 0 3 2a3.5 3.5 0 1 0 3-3.5c-2 0-4-1-5-2.500" /> },
  { id: "monitor", title: "Monitor", width: 340, left: 40, top: 50, icon: <path d="M3 13h4l3-8 4 14 3-6h4" /> },
  { id: "terminal", title: "Terminal", width: 440, left: 30, top: 26, icon: <path d="M4 6l6 6-6 6M12 19h8" /> },
];

/** Below this the desktop shows one window at a time. */
const COMPACT_PX = 760;

/** The current minute, re-rendering only when it changes. */
function useMinute() {
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60_000));
  useEffect(() => {
    const timer = setInterval(() => setMinute(Math.floor(Date.now() / 60_000)), 1000);
    return () => clearInterval(timer);
  }, []);
  return new Date(minute * 60_000);
}
const formatTime = (date: Date) => date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function LockScreen({ now, onUnlock }: { now: Date; onUnlock: () => void }) {
  return (
    <motion.div
      exit={{ y: "-100%" }}
      transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      onClick={onUnlock}
      className="absolute inset-0 z-[1000] flex cursor-pointer flex-col items-center justify-between bg-black/35 px-6 py-14 text-center backdrop-blur-lg select-none"
    >
      <p className="text-lg font-semibold">{now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
      <p className="font-[family-name:var(--display)] text-[clamp(6rem,19vw,17rem)] leading-none font-extrabold tracking-[-0.05em] tabular-nums">{formatTime(now)}</p>
      {/* The whole screen is clickable; this is the same action for keyboards. */}
      <button type="button" className="cursor-pointer border-b-2 border-[var(--accent)] pb-1 text-lg font-bold">Click to unlock</button>
    </motion.div>
  );
}

interface DesktopProps {
  desktopRef: RefObject<HTMLElement | null>;
  locked: boolean;
  onLockedChange: (locked: boolean) => void;
}

/** Vortex OS: a small window system. Everything on it works. */
export default function Desktop({ desktopRef, locked, onLockedChange }: DesktopProps) {
  const now = useMinute();
  const [compact, setCompact] = useState(false);
  /** Open windows, back to front. */
  const [stack, setStack] = useState<AppId[]>(["monitor", "goo", "springs"]);
  const [wallpaper, setWallpaper] = useState(WALLPAPERS[0]);
  const [particles, setParticles] = useState(18_000);
  const [speed, setSpeed] = useState(1);
  const [islandOpen, setIslandOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [music, setMusic] = useState<Music | null>(null);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < COMPACT_PX));
    observer.observe(desktopRef.current!);
    return () => observer.disconnect();
  }, [desktopRef]);

  useEffect(() => () => music?.close(), [music]);

  const setMusicOn = (on: boolean) => {
    // Browsers only allow sound after a click, so the player is made on the first one.
    const player = music ?? createMusic();
    if (!music) setMusic(player);
    if (on) player.play();
    else player.pause();
    setPlaying(on);
  };

  const raise = (id: AppId) => setStack((current) => (current.at(-1) === id ? current : [...current.filter((open) => open !== id), id]));
  const close = (id: AppId) => setStack((current) => current.filter((open) => open !== id));
  const shown = compact ? stack.slice(-1) : stack;

  const run = (line: string): string | null => {
    const [command, argument = ""] = line.toLowerCase().split(/\s+/);
    const app = APPS.find(({ id }) => id === argument);
    const look = WALLPAPERS.find(({ id }) => id === argument);
    switch (command) {
      case "help":
        return "open | close  springs, goo, monitor, terminal\nwallpaper     ember, moon, moss\nspin          faster, slower, back\nplay  pause   music\nlock  date  whoami  clear";
      case "open":
        if (!app) return "open what? springs, goo, monitor";
        raise(app.id);
        return `${app.title} is open.`;
      case "close":
        if (!app) return "close what? springs, goo, monitor, terminal";
        close(app.id);
        return `${app.title} is closed.`;
      case "wallpaper":
        if (!look) return "ember, moon or moss?";
        setWallpaper(look);
        return `${look.id}. Watch it melt.`;
      case "spin":
        setSpeed((current) => (argument === "faster" ? Math.min(current * 1.8, 8) : argument === "slower" ? current / 1.8 : argument === "back" ? -current : 1));
        return argument === "back" ? "Against the drain it is." : "Done.";
      case "play":
        setMusicOn(true);
        setIslandOpen(true);
        return "Calm Horizons, composed as you listen.";
      case "pause":
        setMusicOn(false);
        return "Silence.";
      case "lock":
        onLockedChange(true);
        return "Locked.";
      case "date":
        return new Date().toString();
      case "whoami":
        return "A visitor with good taste.";
      case "sudo":
        return "Nice try.";
      case "clear":
        return null;
      default:
        return `${command}: not a thing here. Try help.`;
    }
  };

  const content: Record<AppId, ReactNode> = {
    springs: <Springs />,
    goo: <Goo />,
    monitor: <Monitor count={particles} onCountChange={setParticles} />,
    terminal: <Terminal onCommand={run} />,
  };

  return (
    <section
      ref={desktopRef}
      aria-label="Vortex OS"
      className="relative h-[max(38rem,min(calc(var(--screen)*0.92),58rem))] w-full overflow-hidden border-y border-[var(--paper)]/20"
    >
      <Field look={wallpaper.look} count={particles} speed={speed} at={[0, 0.12]} scale={1.15} />

      <AnimatePresence initial={false}>
        {locked && <LockScreen key="lock" now={now} onUnlock={() => onLockedChange(false)} />}
      </AnimatePresence>

      <div inert={locked} className="absolute inset-0">
        <div className="absolute inset-x-0 top-0 z-[850] flex h-9 items-center justify-between bg-black/45 px-4 text-[13px] font-semibold select-none">
          <span className="font-[family-name:var(--display)] text-base font-extrabold">Vortex</span>
          <span className="flex items-center gap-4">
            <button type="button" onClick={() => onLockedChange(true)} className="cursor-pointer hover:text-[var(--accent)]">Lock</button>
            <span className="tabular-nums">{formatTime(now)}</span>
          </span>
        </div>

        <DynamicIsland music={music} playing={playing} onToggle={() => setMusicOn(!playing)} open={islandOpen} onOpenChange={setIslandOpen} />

        <AnimatePresence>
          {!locked &&
            APPS.filter(({ id }) => shown.includes(id)).map(({ id, title, width, left, top }) => (
              <Window
                key={id}
                title={title}
                width={width}
                left={left}
                top={top}
                z={10 + stack.indexOf(id)}
                focused={stack.at(-1) === id}
                compact={compact}
                desktopRef={desktopRef}
                onFocus={() => raise(id)}
                onClose={() => close(id)}
              >
                {content[id]}
              </Window>
            ))}
        </AnimatePresence>

        <Dock items={APPS.map(({ id, title, icon }) => ({ id, title, icon, open: shown.includes(id) }))} onPick={(id) => raise(id as AppId)}>
          <div role="group" aria-label="Wallpaper" className="flex h-[46px] items-center gap-2.5">
            {WALLPAPERS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-label={option.id}
                aria-pressed={option === wallpaper}
                onClick={() => setWallpaper(option)}
                className={`relative h-5 w-5 cursor-pointer transition-transform before:absolute before:-inset-1.5 hover:scale-125 ${option === wallpaper ? "ring-2 ring-[var(--paper)] ring-offset-2 ring-offset-black" : ""}`}
                style={{ background: option.swatch }}
              />
            ))}
          </div>
        </Dock>
      </div>
    </section>
  );
}

