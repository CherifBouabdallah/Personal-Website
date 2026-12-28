import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useMotionPrefs } from "../../lib/motion";

const REACH_PX = 110;
const FAR = -9999;

export interface DockItem {
  id: string;
  title: string;
  icon: ReactNode;
  open: boolean;
}

function DockButton({ item, mouseX, onClick }: { item: DockItem; mouseX: MotionValue<number>; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const { reduced } = useMotionPrefs();
  const size = useSpring(
    useTransform(mouseX, (x) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box || x === FAR || reduced) return 46;
      const near = Math.max(0, 1 - Math.abs(x - box.left - box.width / 2) / REACH_PX);
      return 46 + 24 * near * near * (3 - 2 * near);
    }),
    { stiffness: 380, damping: 26, mass: 0.4 },
  );

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={item.open ? `${item.title}, open` : item.title}
      style={{ width: size, height: size }}
      className="group relative flex cursor-pointer items-center justify-center border border-[var(--paper)]/25 bg-[var(--panel)] transition-colors hover:border-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-1/2 w-1/2 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="square">
        {item.icon}
      </svg>
      <span aria-hidden className="pointer-events-none absolute -top-8 bg-black px-2 py-1 text-xs font-semibold whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.title}
      </span>
      {item.open && <span aria-hidden className="absolute -bottom-2 h-1 w-3 bg-[var(--accent)]" />}
    </motion.button>
  );
}

/** Icons swell toward the mouse. */
export default function Dock({ items, onPick, children }: { items: DockItem[]; onPick: (id: string) => void; children: ReactNode }) {
  const mouseX = useMotionValue(FAR);
  return (
    <div
      onPointerMove={(e) => e.pointerType === "mouse" && mouseX.set(e.clientX)}
      onPointerLeave={() => mouseX.set(FAR)}
      className="absolute bottom-4 left-1/2 z-[800] flex h-[62px] -translate-x-1/2 items-end gap-2 pb-2"
    >
      {items.map((item) => (
        <DockButton key={item.id} item={item} mouseX={mouseX} onClick={() => onPick(item.id)} />
      ))}
      <span aria-hidden className="mx-1 h-11 w-px bg-[var(--paper)]/25" />
      {children}
    </div>
  );
}
