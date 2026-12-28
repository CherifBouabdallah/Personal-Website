import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface Feature {
  tag: string;
  title: string;
  text: string;
  /** Reacts to the card's hover, through `group-hover:` or the "hover" variant. */
  visual: ReactNode;
}

const FEATURES: Feature[] = [
  {
    tag: "framer-motion / svg filter",
    title: "Fluid Transitions",
    text: "Gooey morphing vectors using SVG blend-mode filters and spring animations.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2">
        <div className="flex items-center justify-center space-x-3.5 gooey relative w-24 h-16">
          <div className="w-9 h-9 rounded-full bg-[#FDFBF7] transition-all duration-500 ease-out group-hover:translate-x-7" />
          <div className="w-6 h-6 rounded-full bg-[#FDFBF7] transition-all duration-500 ease-out group-hover:-translate-x-7" />

          {/* SVG Gooey filter */}
          <svg className="absolute w-0 h-0">
            <defs>
              <filter id="gooey-filter-effect">
                <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10" result="goo" />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>
        </div>
      </div>
    ),
  },
  {
    tag: "keyframe physics",
    title: "Interactive Physics",
    text: "Bell shake notification triggers styled with custom CSS keyframes and spring physics.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2">
        <div className="relative">
          {/* Notification Badge dot */}
          <div className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-orange-500 border border-stone-950 transition-transform duration-300 group-hover:scale-125 z-10" />

          {/* Bell SVG */}
          <svg className="w-12 h-12 fill-current text-[#FDFBF7] bell-animate origin-top" viewBox="0 0 24 24">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
        </div>
      </div>
    ),
  },
  {
    tag: "react hooks",
    title: "Real-Time Data",
    text: "Synchronized date-time engines driven by modular React scheduler states.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2">
        <svg className="w-12 h-12 fill-none stroke-[#FDFBF7] stroke-2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          {/* Minute hand rotates 540 degrees */}
          <path className="origin-center transition-transform duration-500 ease-out group-hover:rotate-[540deg]" strokeLinecap="round" d="M12 12V7" style={{ transformOrigin: "12px 12px" }} />
          {/* Hour hand rotates 180 degrees */}
          <path className="origin-center transition-transform duration-500 ease-out group-hover:rotate-[180deg]" strokeLinecap="round" d="M12 12h4" style={{ transformOrigin: "12px 12px" }} />
        </svg>
      </div>
    ),
  },
  {
    tag: "touch api / event handlers",
    title: "Gesture Interaction",
    text: "Responsive mouse hover and touch swipe gestures with elastic boundary dampening.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2 relative">

        {/* Ripple curves fading in and scaling */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="w-16 h-16 text-orange-500/40 fill-none stroke-current stroke-2 overflow-visible" viewBox="0 0 24 24">
            <path className="wave-animate-1 opacity-0" d="M2 12 C 5 6, 19 6, 22 12" />
            <path className="wave-animate-2 opacity-0" d="M4 14 C 7 9, 17 9, 20 14" />
            <path className="wave-animate-3 opacity-0" d="M6 16 C 9 12, 15 12, 18 16" />
          </svg>
        </div>

        {/* Hand cursor icon */}
        <svg className="w-10 h-10 fill-current text-[#FDFBF7] transition-all duration-300 origin-bottom group-hover:-rotate-12 group-hover:translate-x-1.5 group-hover:-translate-y-1.5" viewBox="0 0 24 24">
          <path d="M12 24c6.63 0 12-5.37 12-12S18.63 0 12 0 0 5.37 0 12s5.37 12 12 12zm-1-19.4c0-.33.27-.6.6-.6s.6.27.6.6v7.3h-1.2V4.6zm-2.4 1.7c0-.33.27-.6.6-.6s.6.27.6.6v5.6H8.6V6.3zm4.8.8c0-.33.27-.6.6-.6s.6.27.6.6v4.8h-1.2V7.1zm2.4 1.7c0-.33.27-.6.6-.6s.6.27.6.6v3.2h-1.2V8.8z" />
        </svg>
      </div>
    ),
  },
  {
    tag: "css transforms",
    title: "Vector Animations",
    text: "Lid-lifting 3D effect present box utilizing complex CSS hover translations.",
    visual: (
      <div className="h-20 flex flex-col items-center justify-center overflow-visible mb-2 relative">
        {/* Sparkle star pops up */}
        <svg className="absolute w-4 h-4 fill-current text-orange-500 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-[-24px] group-hover:scale-125 transition-all duration-500" viewBox="0 0 24 24">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>

        {/* Present Lid */}
        <svg className="w-12 h-4 fill-current text-[#FDFBF7] transition-all duration-300 group-hover:-translate-y-2 group-hover:rotate-6 origin-bottom-right" viewBox="0 0 24 8">
          <rect x="1" y="1" width="22" height="6" rx="1" />
          <path d="M10 1h4v6h-4z" />
        </svg>
        {/* Present Box base */}
        <svg className="w-10 h-8 fill-current text-[#FDFBF7]/80 mt-[-1px]" viewBox="0 0 20 16">
          <rect x="1" y="0" width="18" height="15" rx="1" />
          <path d="M8 0h4v15H8z" className="text-[#FDFBF7]" />
        </svg>
      </div>
    ),
  },
  {
    tag: "parametric state",
    title: "HUD Control Panels",
    text: "Bidirectional custom control knobs with instantaneous React state interpolation.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2">
        <div className="w-16 h-12 border border-[#FDFBF7]/40 rounded-lg p-2.5 flex flex-col justify-between relative bg-stone-950/60">
          {/* Slider Track 1 */}
          <div className="w-full h-1.5 bg-white/10 rounded-full relative">
            <div className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-orange-500 border border-stone-950 transition-transform duration-500 ease-out group-hover:translate-x-6" style={{ left: '10%' }} />
          </div>
          {/* Slider Track 2 */}
          <div className="w-full h-1.5 bg-white/10 rounded-full relative">
            <div className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FDFBF7] border border-stone-950 transition-transform duration-500 ease-out group-hover:translate-x-4" style={{ left: '20%' }} />
          </div>
        </div>
      </div>
    ),
  },
  {
    tag: "flexible grid",
    title: "Modular Widgets",
    text: "Responsive battery levels and weather docks with modular CSS grid architecture.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2 gap-2">
        {/* Battery circular widget */}
        <div className="w-8 h-8 rounded-full border-2 border-dashed border-[#FDFBF7]/30 flex items-center justify-center group-hover:border-solid group-hover:border-orange-500 group-hover:scale-105 transition duration-300">
          <span className="text-[7.5px] font-mono font-bold text-orange-400">87%</span>
        </div>
        {/* Sun Weather Widget */}
        <div className="w-8 h-8 rounded-lg bg-stone-950 border border-[#FDFBF7]/10 flex items-center justify-center group-hover:scale-105 group-hover:rotate-12 transition duration-300">
          <svg className="w-4.5 h-4.5 text-orange-400" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    ),
  },
  {
    tag: "svg line drawing",
    title: "Blazing Fast",
    text: "Lightning-fast page rendering optimized using stroke line drawing variants.",
    visual: (
      <div className="h-20 flex items-center justify-center overflow-visible mb-2">
        <svg className="w-12 h-12 text-[#FDFBF7] group-hover:text-orange-500 transition-colors duration-300 overflow-visible" viewBox="0 0 24 24">
          <motion.path
            d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="200"
            variants={{
              rest: { strokeDashoffset: 0, fill: "rgba(249, 115, 22, 0)" },
              hover: {
                strokeDashoffset: [200, 0],
                fill: ["rgba(249, 115, 22, 0)", "rgba(249, 115, 22, 1)"],
                transition: { duration: 0.8, ease: "easeInOut" }
              }
            }}
            className="group-hover:drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]"
          />
        </svg>
      </div>
    ),
  },
];

function FeatureCard({ tag, title, text, visual }: Feature) {
  return (
    <motion.li
      initial="rest"
      animate="rest"
      whileHover="hover"
      className="group relative flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-stone-800 bg-stone-900/40 p-6 shadow-lg transition-colors duration-300 hover:border-orange-500/30 hover:bg-stone-900/60"
    >
      <span className="mb-2 rounded border border-orange-500/10 bg-orange-950/20 px-2 py-0.5 font-mono text-[8px] font-bold tracking-wider text-orange-500 uppercase">
        {tag}
      </span>
      {visual}
      <h3 className="text-base font-bold tracking-tight">{title}</h3>
      <p className="mx-auto mt-2 max-w-[180px] text-[10px] leading-relaxed font-medium text-stone-400">{text}</p>
    </motion.li>
  );
}

export default function FeatureCards() {
  return (
    <ul className="grid w-full max-w-[1440px] grid-cols-1 gap-6 text-center sm:grid-cols-2 md:grid-cols-4">
      {FEATURES.map((feature) => (
        <FeatureCard key={feature.title} {...feature} />
      ))}
    </ul>
  );
}
