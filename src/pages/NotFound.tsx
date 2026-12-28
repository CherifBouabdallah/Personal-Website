import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import CharRise from "../components/CharRise";
import Footer from "../components/Footer";
import { useLanguage } from "../lib/language";
import { EASE_ENTER, useMotionPrefs } from "../lib/motion";

function Rise({ delay, children }: { delay: number; children: ReactNode }) {
  const { reduced } = useMotionPrefs();
  return (
    <motion.div
      className="relative z-20"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: EASE_ENTER, delay }}
    >
      {children}
    </motion.div>
  );
}

export default function NotFound() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [before, after] = t.notFoundMessage.split("{path}");

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center gap-8 overflow-hidden px-6 text-center text-theme-text">
      <h1 className="font-maghfirea text-[clamp(6rem,18vw,260px)] leading-[0.8]">
        <CharRise text="404" distance={150} stagger={0.08} />
      </h1>

      <div className="relative z-20 max-w-md space-y-4">
        <Rise delay={0.3}>
          <p className="font-serif text-2xl text-theme-muted italic md:text-3xl">{t.notFound}</p>
        </Rise>
        <Rise delay={0.4}>
          <p className="font-mono text-[11px] leading-relaxed tracking-wide text-theme-text/70 sm:text-xs">
            {before}
            <code className="rounded border border-white/5 bg-black/20 px-2 py-0.5 font-semibold break-all text-theme-muted">{pathname}</code>
            {after}
          </p>
        </Rise>
      </div>

      <Rise delay={0.5}>
        <Link
          to="/"
          className="group mt-4 inline-flex items-center gap-2 rounded-xl border border-theme-text/15 bg-theme-text/5 px-6 py-3 font-mono text-[10px] font-bold tracking-widest uppercase transition duration-200 hover:bg-theme-text/10 active:scale-[0.98]"
        >
          <Home size={12} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5" />
          {t.backHome}
        </Link>
      </Rise>

      <Footer style={{ opacity: 0.65 }} />
    </main>
  );
}
