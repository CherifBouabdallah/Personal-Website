import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMotionPrefs } from "../lib/motion";

const SPRING = { stiffness: 170, damping: 14, mass: 0.5 };

/** Leans toward the mouse while it's near, and swings back when it leaves. */
export default function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  const follow = (e: PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const { left, top, width, height } = ref.current!.getBoundingClientRect();
    x.set((e.clientX - left - width / 2) * strength);
    y.set((e.clientY - top - height / 2) * strength);
  };
  const release = () => {
    x.set(0);
    y.set(0);
  };

  return (
    // The still outer box is what's measured; the inner one moves.
    <div ref={ref} onPointerMove={follow} onPointerLeave={release} className="-m-5 p-5">
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
}
