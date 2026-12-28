import { useEffect, useRef, useState } from "react";
import { MAX_PARTICLES } from "../Field";

const SAMPLES = 120;
const WIDTH = 300;
const HEIGHT = 64;
/** Top of the graph: two frames at 60 Hz. */
const CEILING_MS = 34;

/** This page's real frame times, and a slider to make it sweat. */
export default function Monitor({ count, onCountChange }: { count: number; onCountChange: (count: number) => void }) {
  const lineRef = useRef<SVGPolylineElement>(null);
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    const times: number[] = [];
    let last = performance.now();
    let shown = last;
    let raf = requestAnimationFrame(function tick(now) {
      raf = requestAnimationFrame(tick);
      times.push(now - last);
      last = now;
      if (times.length > SAMPLES) times.shift();
      lineRef.current?.setAttribute(
        "points",
        times.map((ms, i) => `${(i / (SAMPLES - 1)) * WIDTH},${HEIGHT - (Math.min(ms, CEILING_MS) / CEILING_MS) * HEIGHT}`).join(" "),
      );
      if (now - shown > 500) {
        shown = now;
        setFps(Math.round(1000 / (times.reduce((a, b) => a + b, 0) / times.length)));
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="p-4">
      <p className="flex items-baseline gap-2">
        <span className="font-[family-name:var(--display)] text-5xl leading-none font-extrabold tabular-nums">{fps ?? "–"}</span>
        <span className="text-sm text-[var(--paper)]/70">frames per second, right now</span>
      </p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden className="mt-4 w-full border-b border-[var(--paper)]/30">
        <polyline ref={lineRef} fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      </svg>
      <label className="mt-4 block text-xs">
        <span className="flex justify-between">
          <span className="text-[var(--paper)]/70">Particles in the wallpaper</span>
          <span className="font-bold tabular-nums">{count.toLocaleString("en-US")}</span>
        </span>
        <input type="range" min={1000} max={MAX_PARTICLES} step={1000} value={count} onChange={(e) => onCountChange(Number(e.target.value))} />
      </label>
    </div>
  );
}
