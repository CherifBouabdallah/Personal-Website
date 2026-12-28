import { useEffect, useMemo, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useMotionPrefs } from "../../../lib/motion";

const SECONDS = 2;
const WIDTH = 360;
const HEIGHT = 150;
/** The curve overshoots: leave it room above the target line. */
const SCALE = HEIGHT / 1.9;

const KNOBS = [
  { key: "stiffness", min: 20, max: 600, step: 10 },
  { key: "damping", min: 1, max: 50, step: 1 },
  { key: "mass", min: 0.2, max: 5, step: 0.1 },
] as const;
type Spring = Record<(typeof KNOBS)[number]["key"], number>;

/** The same equation the animation runs, integrated ahead of time to draw it. */
function curve({ stiffness, damping, mass }: Spring) {
  const dt = 1 / 480;
  let x = 0;
  let v = 0;
  let settled = 0;
  const points: string[] = [];
  for (let i = 0; i <= SECONDS / dt; i++) {
    if (i % 4 === 0) points.push(`${((i * dt) / SECONDS) * WIDTH},${HEIGHT - x * SCALE}`);
    if (Math.abs(x - 1) > 0.01) settled = i * dt;
    v += ((stiffness * (1 - x) - damping * v) / mass) * dt;
    x += v * dt;
  }
  return { points: points.join(" "), settled: settled > SECONDS - 0.05 ? null : settled };
}

/** Tune a spring, see its curve, feel it, take the code. */
export default function Springs() {
  const { reduced } = useMotionPrefs();
  const [spring, setSpring] = useState<Spring>({ stiffness: 220, damping: 11, mass: 1 });
  const [copied, setCopied] = useState(false);
  const { points, settled } = useMemo(() => curve(spring), [spring]);
  const code = `{ type: "spring", stiffness: ${spring.stiffness}, damping: ${spring.damping}, mass: ${spring.mass} }`;

  const x = useMotionValue(0);
  const left = useTransform(x, (value) => `${10 + value * 66}%`);
  const [goal, setGoal] = useState(1);
  const throwIt = () => setGoal((current) => 1 - current);

  // Every change of the knobs throws the block again, once the hand rests.
  useEffect(() => {
    const timer = setTimeout(throwIt, 160);
    return () => clearTimeout(timer);
  }, [spring]);
  useEffect(() => {
    const run = animate(x, goal, reduced ? { duration: 0 } : { type: "spring", ...spring });
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // The code is on screen: it can still be selected.
    }
  };

  return (
    <div className="p-4">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full overflow-visible" role="img" aria-label={`Spring curve, ${settled === null ? "still moving after two seconds" : `settles in ${settled.toFixed(2)} seconds`}`}>
        <line x1="0" x2={WIDTH} y1={HEIGHT - SCALE} y2={HEIGHT - SCALE} stroke="var(--paper)" strokeOpacity="0.3" strokeDasharray="3 4" />
        <line x1="0" x2={WIDTH} y1={HEIGHT} y2={HEIGHT} stroke="var(--paper)" strokeOpacity="0.3" />
        <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>

      <button type="button" onClick={throwIt} aria-label="Throw the block" className="relative mt-4 block h-14 w-full cursor-pointer border-b border-[var(--paper)]/30">
        <motion.span style={{ left }} className="absolute bottom-0 h-11 w-11 bg-[var(--paper)]" />
      </button>

      <div className="mt-4 grid grid-cols-3 gap-4">
        {KNOBS.map(({ key, min, max, step }) => (
          <label key={key} className="text-xs">
            <span className="flex justify-between gap-1">
              <span className="text-[var(--paper)]/70 capitalize">{key}</span>
              <span className="font-bold tabular-nums">{spring[key]}</span>
            </span>
            <input type="range" min={min} max={max} step={step} value={spring[key]} onChange={(e) => setSpring({ ...spring, [key]: Number(e.target.value) })} />
          </label>
        ))}
      </div>

      <button type="button" onClick={copy} className="mt-3 w-full cursor-pointer bg-black/40 px-3 py-2.5 text-left font-[family-name:var(--mono)] text-[11px] leading-relaxed break-words transition-colors hover:bg-black/70">
        {copied ? "Copied." : code}
      </button>
    </div>
  );
}
