import { useRef } from "react";
import { motion } from "framer-motion";

const BLOBS = [
  { size: 104, x: 30, y: 30, color: "var(--paper)" },
  { size: 76, x: 48, y: 46, color: "var(--accent)" },
  { size: 60, x: 24, y: 58, color: "var(--paper)" },
  { size: 48, x: 62, y: 24, color: "var(--paper)" },
  { size: 40, x: 70, y: 56, color: "var(--accent)" },
  { size: 30, x: 14, y: 26, color: "var(--accent)" },
];

/**
 * Blur everything, then make the alpha so steep that only what overlaps enough
 * survives: neighbors grow necks toward each other and snap apart.
 */
export default function Goo() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="relative h-[17rem] overflow-hidden">
      <svg aria-hidden className="absolute h-0 w-0">
        <filter id="vortex-goo" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" />
        </filter>
      </svg>
      <p className="absolute top-3 left-4 text-xs text-[var(--paper)]/70 select-none">Pull them apart. Throw them.</p>
      <div className="absolute inset-0" style={{ filter: "url(#vortex-goo)" }}>
        {BLOBS.map(({ size, x, y, color }, i) => (
          <motion.div
            key={i}
            drag
            dragConstraints={ref}
            dragElastic={0.25}
            dragTransition={{ power: 0.35, timeConstant: 260, bounceStiffness: 180, bounceDamping: 9 }}
            whileDrag={{ scale: 1.12 }}
            className="absolute cursor-grab touch-none rounded-full active:cursor-grabbing"
            style={{ width: size, height: size, left: `${x}%`, top: `${y}%`, background: color }}
          />
        ))}
      </div>
    </div>
  );
}
