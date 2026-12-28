import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import Footer from "../components/Footer";
import Magnetic from "../components/Magnetic";
import SplitLine from "../components/SplitLine";
import { EmailIcon, GithubIcon, LinkedinIcon } from "../components/icons";
import { useLanguage } from "../lib/language";
import { SPRING_UI, useMotionPrefs } from "../lib/motion";

interface Channel {
  name: string;
  Icon: ComponentType<{ className?: string }>;
  /** What the card shows. */
  display: string;
  /** What the copy button copies. */
  value: string;
  url: string;
}

const CHANNELS: Channel[] = [
  { name: "GitHub", Icon: GithubIcon, display: "github.com/CherifBouabdallah", value: "https://github.com/CherifBouabdallah", url: "https://github.com/CherifBouabdallah" },
  { name: "Email", Icon: EmailIcon, display: "contact@cherifbouabdallah.dev", value: "contact@cherifbouabdallah.dev", url: "mailto:contact@cherifbouabdallah.dev" },
  { name: "LinkedIn", Icon: LinkedinIcon, display: "linkedin.com/in/cherif-bouabdallah", value: "https://www.linkedin.com/in/cherif-bouabdallah/", url: "https://www.linkedin.com/in/cherif-bouabdallah/" },
];

const CARD_BUTTON =
  "flex flex-1 cursor-pointer items-center justify-center rounded-xl px-3 py-2.5 font-mono text-[10px] font-bold tracking-wider uppercase transition duration-200 active:scale-[0.98]";

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = useLanguage();
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
    } catch {
      setResult("failed"); // no permission, or not https
    }
  };

  return (
    <button type="button" onClick={copy} aria-live="polite" className={`${CARD_BUTTON} bg-theme-text text-theme-bg hover:bg-theme-text/90`}>
      {result === "copied" ? t.copied : result === "failed" ? t.copyFailed : label}
    </button>
  );
}

function ChannelButton({ channel, open, onToggle }: { channel: Channel; open: boolean; onToggle: () => void }) {
  const { t } = useLanguage();
  const { transition } = useMotionPrefs();
  const cardId = useId();
  const { name, Icon, display, value, url } = channel;
  const isEmail = url.startsWith("mailto:");

  return (
    // On phones the card centers on the whole row; next to an icon it would run off the screen.
    <div className="md:relative">
      <Magnetic>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onClick={onToggle}
        className="group flex cursor-pointer flex-col items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-theme-text/60"
      >
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-full border transition duration-500 group-hover:scale-105 group-hover:border-theme-text group-hover:bg-theme-text group-hover:text-theme-bg md:h-20 md:w-20 ${
            open ? "border-theme-text bg-theme-text text-theme-bg" : "border-theme-text/20 bg-theme-text/5 text-theme-text/90"
          }`}
        >
          <Icon className="h-5 w-5 md:h-6 md:w-6" />
        </span>
        <span className="mt-4 font-mono text-[9px] tracking-[0.25em] text-theme-text/80 uppercase transition-colors duration-300 group-hover:text-theme-text md:text-[10px]">
          {name}
        </span>
      </button>
      </Magnetic>

      <AnimatePresence>
        {open && (
          <motion.div
            id={cardId}
            role="group"
            aria-label={name}
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.92 }}
            transition={transition(SPRING_UI)}
            style={{ originX: 0.5, originY: 0 }}
            className="absolute top-full left-1/2 z-50 mt-4 flex w-[19rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-3 rounded-2xl border border-theme-text/10 bg-[#2A4530] p-4"
          >
            <span className="font-mono text-[11px] font-bold tracking-wide text-theme-text/90 select-all">{display}</span>
            <div className="flex w-full gap-2">
              <CopyButton value={value} label={isEmail ? t.copyAddress : t.copyLink} />
              <a
                href={url}
                target={isEmail ? undefined : "_blank"}
                rel="noopener noreferrer"
                className={`${CARD_BUTTON} border border-theme-text/20 bg-theme-text/10 text-theme-text hover:bg-theme-text/20`}
              >
                {isEmail ? t.writeEmail : t.visit}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const { t } = useLanguage();
  const { reduced } = useMotionPrefs();
  const [openName, setOpenName] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const channelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openName) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!channelsRef.current?.contains(e.target as Node)) setOpenName(null);
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpenName(null);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openName]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end end"] });
  const progress = useSpring(scrollYProgress, { damping: 30, stiffness: 120, mass: 0.8 });
  const footerOpacity = useTransform(progress, [0.65, 0.98], [0, 0.65]);
  const footerY = useTransform(progress, [0.65, 0.98], [15, 0]);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 pt-40 pb-24 text-theme-text selection:bg-theme-text selection:text-theme-bg md:pt-56 md:pb-32"
    >
      <h2 className="mb-16 text-center font-maghfirea text-[clamp(4.5rem,17vw,300px)] leading-[0.9] md:mb-24">
        <SplitLine text={t.nav.contact} />
      </h2>

      <div ref={channelsRef} className="relative z-20 flex justify-center gap-8 border-t border-theme-text/10 pt-14 sm:gap-10 md:gap-16">
        {CHANNELS.map((channel) => (
          <ChannelButton
            key={channel.name}
            channel={channel}
            open={openName === channel.name}
            onToggle={() => setOpenName((current) => (current === channel.name ? null : channel.name))}
          />
        ))}
      </div>

      <Footer style={reduced ? { opacity: 0.65 } : { opacity: footerOpacity, y: footerY }} />
    </section>
  );
}
