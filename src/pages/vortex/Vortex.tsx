import { useState, type SyntheticEvent } from "react";
import { motion } from "framer-motion";
import BackToPortfolioButton from "../../components/BackToPortfolioButton";
import type { ProjectPageProps } from "../../data/projects";
import { useRouteFonts, VORTEX_FONTS } from "../../hooks/useRouteFonts";
import { useMotionPrefs } from "../../lib/motion";
import DesktopMockup from "./DesktopMockup";
import FeatureCards from "./FeatureCards";
import "./vortex.css";

// Vortex is a fake product demo: its own nav and CTA buttons stay animated but
// never leave the page. Only BackToPortfolioButton navigates for real.
const dead = (e: SyntheticEvent) => e.preventDefault();

function Header({ isPreview }: { isPreview: boolean }) {
  return (
    <header className={`${isPreview ? 'absolute' : 'fixed'} top-0 left-0 right-0 w-full flex items-center justify-between border-b border-[#FDFBF7]/5 bg-[#1C1917]/85 backdrop-blur-md px-4 py-4.5 shadow-md z-30`}>
      {/* Logo element */}
      <div className="flex items-center cursor-pointer group">
        <div className="relative mr-3 w-8 h-8 rounded-lg border-2 border-[#FDFBF7] overflow-hidden flex items-center justify-center bg-stone-950">
          {/* Sliding cover gradient */}
          <div className="absolute inset-[1.5px] rounded-[5px] bg-gradient-to-t from-orange-500/20 to-orange-500/90 transition-transform duration-500 ease-out group-hover:-translate-x-full group-hover:scale-x-50 group-hover:opacity-25" />
          {/* Logo SVG symbol */}
          <svg className="w-4 h-4 text-[#FDFBF7] z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span className="vortex-font-bricolage text-xl font-bold tracking-tight">Vortex</span>
      </div>

      {/* Nav links right */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Portfolio link */}
        <a href="#" onClick={dead} className="group flex items-center text-sm font-bold text-[#FDFBF7]/70 hover:text-[#FDFBF7] transition duration-300">
          <svg className="w-4.5 h-4.5 mr-1.5 fill-current transition-transform duration-300 group-hover:-rotate-12" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12z" />
          </svg>
          <span className="hidden sm:inline">Portfolio</span>
        </a>

        {/* GitHub Link Button with Arrow Slide */}
        <a
          href="#"
          onClick={dead}
          className="hidden sm:inline-flex group relative items-center justify-center rounded-xl bg-[#FDFBF7]/10 hover:bg-[#FDFBF7]/15 px-4 py-2.5 text-xs sm:text-sm font-bold transition duration-300 overflow-hidden pl-10 pr-4 select-none h-11 border border-[#FDFBF7]/5 text-[#FDFBF7]"
        >
          {/* GitHub icon left */}
          <div className="absolute left-3.5 transition-all duration-300 group-hover:-translate-x-full group-hover:scale-x-50 group-hover:opacity-0 group-hover:blur-xs">
            <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
          </div>
          {/* Centered label */}
          <div className="transition-transform duration-300 group-hover:-translate-x-3.5 whitespace-nowrap">
            View GitHub
          </div>
          {/* Arrow right sliding in */}
          <div className="absolute right-3.5 translate-x-full scale-x-50 opacity-0 blur-xs transition-all duration-300 group-hover:translate-x-0 group-hover:scale-x-100 group-hover:opacity-100 group-hover:blur-none text-[#F97316]">
            <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </a>

        {/* Hire Cherif Button */}
        <button
          type="button"
          className="group relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#FDFBF7] text-stone-900 hover:bg-[#FDFBF7]/90 px-4 py-2.5 text-xs sm:text-sm font-bold transition duration-300 h-11 border border-[#FDFBF7]/10 cursor-pointer"
        >
          {/* Gear/Star SVG badge */}
          <svg className="mr-2 w-4 h-4 fill-current text-orange-500 gear-spin-hover" viewBox="0 0 24 24">
            <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.11-1.03-.41-2.01-.91-2.92l1.64-1.64c.39-.39.39-1.02 0-1.41l-1.41-1.41c-.39-.39-1.02-.39-1.41 0l-1.64 1.64c-.91-.5-1.89-.8-2.92-.91V3.5c0-.55-.45-1-1-1h-2c-.55 0-1 .45-1 1V5.7c-1.03.11-2.01.41-2.92.91L5.03 4.97c-.39-.39-1.02-.39-1.41 0L2.21 6.38c-.39.39-.39 1.02 0 1.41l1.64 1.64c-.5.91-.8 1.89-.91 2.92H1.5c-.55 0-1 .45-1 1v2c0 .55.45 1 1 1h1.44c.11 1.03.41 2.01.91 2.92l-1.64 1.64c-.39.39-.39 1.02 0 1.41l1.41 1.41c.39.39 1.02.39 1.41 0l1.64-1.64c.91.5 1.89.8 2.92.91v2.24c0 .55.45 1 1 1h2c.55 0 1-.45 1-1V18.3c1.03-.11 2.01-.41 2.92-.91l1.64 1.64c.39.39 1.02.39 1.41 0l1.41-1.41c.39-.39.39-1.02 0-1.41l-1.64-1.64c.5-.91.8-1.89.91-2.92h2.24c.55 0 1-.45 1-1v-2c0-.55-.45-1-1-1h-2.24z" />
          </svg>
          <span>Hire Cherif</span>
          <span className="ml-2 rounded-md bg-stone-900 text-stone-100 text-[10px] px-1.5 py-0.5 tracking-wider uppercase font-bold">EPFL</span>
        </button>
      </div>
    </header>
  );
}

function Hero({ onUnlock }: { onUnlock: () => void }) {
  const { reduced } = useMotionPrefs();
  return (
    <section className="w-full max-w-4xl flex flex-col items-center gap-6 text-center">
      <h1 className="vortex-font-bricolage text-5xl sm:text-7xl lg:text-8xl font-black leading-[1.05] tracking-tight text-center relative">
        Vortex Sandbox
        <br />
        for {" "}
        <mark className="relative bg-transparent text-inherit inline-block overflow-visible px-2 sm:px-4">
          <span className="relative z-10">Devs</span>
          {/* Elegant hand-drawn highlighter loop circling 'Devs' */}
          <svg className="absolute -inset-1 sm:-inset-2 w-full h-full text-orange-500 overflow-visible" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
            <motion.path
              d="M10,25 C15,10 40,5 85,12 C95,14 98,22 80,32 C60,40 25,38 12,30 C3,22 8,12 55,6 C75,3 90,8 96,12"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 1.8, ease: "easeInOut", opacity: { delay: 0.5, duration: 0.1 } }}
            />
          </svg>
        </mark>
      </h1>

      <p className="max-w-xl mx-auto text-base sm:text-lg text-[#FDFBF7]/60 leading-relaxed font-medium">
        An interactive creative tech sandbox showcasing high-performance web engineering. Test custom spring models, gooey filters, keyframe physics, and dynamic HUD widgets.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
        <button type="button" onClick={onUnlock} className="group relative inline-flex items-center justify-center rounded-2xl bg-[#FDFBF7] text-stone-950 font-bold px-7 py-4 text-base transition duration-300 shadow-xl shadow-orange-950/20 hover:scale-[1.02] pl-14 cursor-pointer">
          <div className="absolute left-5 transition-all duration-300 group-hover:-translate-x-full group-hover:scale-x-50 group-hover:opacity-0 group-hover:blur-xs">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M19 13H5v-2h14v2z" />
            </svg>
          </div>
          <div className="transition-transform duration-300 group-hover:-translate-x-4">
            Unlock Sandbox
          </div>
          <div className="absolute right-5 translate-x-full scale-x-50 opacity-0 blur-xs transition-all duration-300 group-hover:translate-x-0 group-hover:scale-x-100 group-hover:opacity-100 group-hover:blur-none text-orange-500">
            <svg className="w-5 h-5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        <button type="button" className="group relative inline-flex items-center justify-center rounded-2xl bg-[#FDFBF7]/10 text-[#FDFBF7] font-bold px-6 py-4 text-base transition duration-300 border border-[#FDFBF7]/10 hover:bg-[#FDFBF7]/15 cursor-pointer">
          <svg className="mr-2.5 w-5 h-5 fill-current text-orange-500 group-hover:rotate-180 transition-transform duration-500" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
          </svg>
          <span>Get In Touch</span>
          <span className="ml-2 rounded-lg bg-stone-950 px-2 py-0.5 text-xs text-[#FDFBF7]/80">EPFL</span>
        </button>
      </div>

      {/* Interactive instruction cue */}
      <div className="mt-8 flex items-center justify-center gap-2 text-xs font-bold text-[#FDFBF7]/60 select-none">
        <svg className="w-3.5 h-3.5 fill-current animate-bounce" viewBox="0 0 24 24">
          <path d="M19 15l-1.41-1.41-5.59 5.59V3h-2v16.17l-5.59-5.59L3 15l9 9 9-9z" />
        </svg>
        <span>Psst… it's interactive! Try unlocking the sandbox</span>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="w-full max-w-2xl flex justify-center mt-6">
      <div
        className="w-full border-2 border-stone-800 hover:border-orange-500/40 rounded-[32px] p-8 flex flex-col items-center justify-center gap-5 cursor-pointer group transition-all duration-500 bg-stone-900/30 relative overflow-hidden text-center shadow-2xl"
      >
        {/* Decal background layout */}
        <div className="absolute inset-0 pointer-events-none opacity-5 flex items-center justify-center">
          <div className="w-64 h-64 rounded-full border-4 border-[#FDFBF7]" />
          <div className="absolute w-[360px] h-[360px] rounded-full border border-[#FDFBF7]" />
        </div>

        <span className="vortex-font-mono text-[9px] tracking-[0.3em] uppercase text-orange-500 font-bold">
          03 / INVITATION GATEWAY
        </span>

        <h3 className="vortex-font-bricolage text-3xl sm:text-4xl text-[#FDFBF7] tracking-tight block relative">
          Start A Project With Cherif
          <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-orange-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
        </h3>

        {/* Sliding text link */}
        <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-widest text-[#FDFBF7]/60 group-hover:text-[#FDFBF7]/90 transition-colors duration-300 relative h-4 overflow-hidden w-48 justify-center">
          <span className="ease transition-transform duration-300 group-hover:-translate-y-4">
            GET IN TOUCH
          </span>
          <span className="ease absolute translate-y-4 transition-transform duration-300 group-hover:translate-y-0 text-orange-500">
            LET'S TALK →
          </span>
        </div>
      </div>
    </section>
  );
}

export default function Vortex({ isPreview = false }: ProjectPageProps) {
  useRouteFonts(VORTEX_FONTS);
  // The portfolio preview opens straight on the desktop: there's no time to find the lock.
  const [locked, setLocked] = useState(!isPreview);

  return (
    <main data-morph={isPreview ? undefined : ""} className="vortex-font-sans relative flex min-h-screen w-full flex-col items-center overflow-x-clip bg-[#141212] pb-24 text-[#FDFBF7]">
      {!isPreview && <BackToPortfolioButton />}
      <Header isPreview={isPreview} />

      <div className={`relative z-10 flex w-full max-w-[1440px] flex-col items-center gap-16 px-6 sm:px-12 md:px-16 ${isPreview ? "pt-28" : "pt-40"}`}>
        <Hero onUnlock={() => setLocked(false)} />
        <DesktopMockup locked={locked} onLockedChange={setLocked} />
        <div className="flex w-full flex-col items-center pt-4 select-none">
          <h2 className="mb-2 font-mono text-[9px] tracking-[0.4em] text-[#FDFBF7]/60 uppercase">Sandbox Features Directory</h2>
          <div className="h-px w-full bg-[#FDFBF7]/5" />
        </div>
        <FeatureCards />
        <CallToAction />
      </div>

      {/* Footer */}
      <footer className="mt-32 w-full max-w-[1440px] pt-8 border-t border-[#FDFBF7]/5 flex items-center justify-center text-[9px] font-mono tracking-[0.2em] text-[#FDFBF7]/60 z-10 select-none px-6">
        © {new Date().getFullYear()} CHERIF BOUABDALLAH
      </footer>

      {/* Big typography shadow logo "Vortex" in background */}
      <div className="absolute bottom-0 left-0 right-0 text-center select-none pointer-events-none overflow-hidden h-32 sm:h-48 z-0">
        <span className="font-bold tracking-tight text-[12rem] sm:text-[18rem] md:text-[22rem] leading-none bg-gradient-to-b from-[#FDFBF7]/[0.02] to-transparent bg-clip-text text-transparent opacity-30 select-none uppercase vortex-font-bricolage">
          Vortex
        </span>
      </div>
    </main>
  );
}
