import type { ReactNode } from "react";

/** A card inside a frame, like a screen in its bezel. */
export default function DoubleBezelCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col rounded-[2rem] border border-white/10 bg-white/5 p-2 ${className}`}>
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[calc(2rem-0.5rem)] bg-[#181818] p-6 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.08)] md:p-8">
        {children}
      </div>
    </div>
  );
}
