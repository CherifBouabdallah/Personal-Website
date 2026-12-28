import type { ReactNode, RefObject } from "react";
import { motion, useDragControls } from "framer-motion";
import { useMotionPrefs } from "../../lib/motion";

interface WindowProps {
  title: string;
  width: number;
  /** Where it opens, in % of the desktop. */
  left: number;
  top: number;
  z: number;
  focused: boolean;
  /** Phones: one window at a time, centered, not draggable. */
  compact: boolean;
  desktopRef: RefObject<HTMLElement | null>;
  onFocus: () => void;
  onClose: () => void;
  children: ReactNode;
}

export default function Window({ title, width, left, top, z, focused, compact, desktopRef, onFocus, onClose, children }: WindowProps) {
  const controls = useDragControls();
  const { reduced } = useMotionPrefs();

  return (
    <motion.section
      aria-label={title}
      drag={!compact}
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.06}
      dragConstraints={desktopRef}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
      initial={reduced ? false : { opacity: 0, scale: 0.86, y: 60 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.86, y: 60, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      style={compact ? { zIndex: z } : { zIndex: z, width, left: `min(${left}%, calc(100% - ${width + 12}px))`, top: `${top}%` }}
      className={`absolute flex flex-col border bg-[var(--panel)] shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${compact ? "inset-x-3 top-14" : ""} ${
        focused ? "border-[var(--paper)]/45" : "border-[var(--paper)]/15"
      }`}
    >
      <header
        onPointerDown={(e) => controls.start(e)}
        className={`flex h-9 shrink-0 touch-none items-center justify-between border-b border-[var(--paper)]/15 pl-3 text-[13px] font-bold select-none ${compact ? "" : "cursor-grab active:cursor-grabbing"}`}
      >
        <h3>{title}</h3>
        <button
          type="button"
          aria-label={`Close ${title}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          className="flex h-full w-10 cursor-pointer items-center justify-center transition-colors hover:bg-[var(--accent)] hover:text-black"
        >
          <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 stroke-current" strokeWidth="1.5"><path d="M1 1l10 10M11 1L1 11" /></svg>
        </button>
      </header>
      {children}
    </motion.section>
  );
}
