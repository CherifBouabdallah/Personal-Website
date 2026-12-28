import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import CharRise from "../components/CharRise";
import LanguageSwitcher from "../components/LanguageSwitcher";
import WordReveal from "../components/WordReveal";
import {
  ArduinoIcon,
  BlenderIcon,
  DesignIcon,
  JavaIcon,
  LatexIcon,
  PhotoshopIcon,
  PythonIcon,
  RiscVIcon,
  ScalaIcon,
  VerilogIcon,
} from "../components/icons";
import { lightAt } from "../canopy/sun";
import { lausanneTime, siteTime } from "../canopy/time";
import { useLanguage } from "../lib/language";
import { useMotionPrefs } from "../lib/motion";

const SECRET_TAPS = 10;

interface Skill {
  name: string;
  Icon: ComponentType;
  onClick?: () => void;
}

function SkillList({ title, skills }: { title: string; skills: Skill[] }) {
  return (
    <div>
      <h3 className="mb-4 border-b border-theme-text/10 pb-2 font-mono text-[9px] tracking-[0.2em] text-theme-text/65 uppercase">
        {title}
      </h3>
      <ul className="flex flex-col gap-3">
        {skills.map(({ name, Icon, onClick }) => (
          <li
            key={name}
            onClick={onClick}
            className="flex cursor-default items-center gap-2 font-mono text-[11px] text-theme-text/80 transition-colors hover:text-theme-text"
          >
            <span className="opacity-60">
              <Icon />
            </span>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GatewayLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-6 border-b border-transparent py-1.5 font-mono uppercase transition-colors duration-500 hover:border-theme-text/10"
    >
      <span className="text-[12px] tracking-[0.4em] text-theme-text/70 transition duration-500 group-hover:translate-x-1 group-hover:text-theme-text">
        {children}
      </span>
      <span
        aria-hidden
        className="ml-auto -translate-x-4 text-[10px] text-theme-text/40 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100"
      >
        →
      </span>
    </Link>
  );
}

/** Sits at the bottom of the first screen and fades as soon as the visitor scrolls. */
function ScrollInvite({ label }: { label: string }) {
  const { reduced } = useMotionPrefs();
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 200], [1, 0]);
  const y = useTransform(scrollY, [0, 200], [0, 15]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity, y }}
      className="pointer-events-none absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2"
    >
      <span className="font-mono text-[10px] tracking-[0.3em] text-theme-text/65 uppercase sm:text-[11px]">{label}</span>
      <div className="relative h-[22px] w-[1.5px] overflow-hidden bg-theme-text/20">
        <motion.div
          className="absolute inset-0 bg-theme-text/80"
          animate={reduced ? undefined : { y: ["-100%", "100%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}

/** "Lausanne 16:42 · low sun": says out loud what the light on the page is doing. */
function LightCaption() {
  const { t } = useLanguage();
  const [now, setNow] = useState(siteTime);

  useEffect(() => {
    const timer = setInterval(() => setNow(siteTime()), 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <p title={t.light.note} className="font-mono text-[9px] tracking-[0.25em] text-theme-text/75 uppercase">
      <span className="sr-only">{t.light.note}. </span>
      Lausanne {lausanneTime(now)} · {t.light[lightAt(now).name]}
    </p>
  );
}

const SIDE_HEADING = "mb-6 font-mono text-[11px] tracking-[0.3em] text-theme-text/65 uppercase";

export default function Home() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const { reduced } = useMotionPrefs();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  // Leaving: the page falls behind while the paper slides over it.
  const titleY = useTransform(scrollYProgress, [0, 1], ["0vh", "34vh"]);
  const bodyY = useTransform(scrollYProgress, [0, 1], ["0vh", "16vh"]);
  // Ranges must span the whole 0-1: the browser runs these itself, and invents the missing ends.
  const bodyOpacity = useTransform(scrollYProgress, [0, 0.15, 0.7, 1], [1, 1, 0, 0]);
  const taps = useRef(0);

  // The way into /secret101: ten taps on Photoshop, on a phone, in French.
  const handlePhotoshopTap = () => {
    if (lang !== "fr" || window.innerWidth >= 768) return;
    taps.current += 1;
    if (taps.current >= SECRET_TAPS) navigate("/secret101");
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen w-full flex-col overflow-hidden px-6 pt-24 pb-24 text-theme-text selection:bg-theme-text selection:text-theme-bg md:px-16 md:pt-32 md:pb-16 lg:px-24 xl:px-32"
    >
      <div className="mx-auto flex w-full max-w-[1700px] flex-1 flex-col justify-center">
        <motion.h1 style={reduced ? undefined : { y: titleY }} className="mb-14 w-full text-center font-maghfirea text-[clamp(2.4rem,10.4vw,230px)] leading-[0.92] tracking-[-0.02em] md:mb-20">
          <CharRise text="Cherif Bouabdallah" />
        </motion.h1>

        <motion.div
          style={reduced ? undefined : { y: bodyY, opacity: bodyOpacity }}
          className="relative z-20 grid grid-cols-1 gap-y-14 border-t border-theme-text/10 pt-10 md:grid-cols-12 md:gap-x-14"
        >
          <div className="flex flex-col gap-10 md:col-span-7 md:border-r md:border-theme-text/10 md:pr-14">
            <div className="flex items-start justify-between gap-6">
              <LanguageSwitcher />
              <LightCaption />
            </div>
            <WordReveal
              text={t.monologue}
              delay={0.05}
              className="text-[16px] leading-relaxed font-medium text-theme-text/90 md:text-[19px]"
            />
            <WordReveal
              text={t.background}
              delay={0.15}
              className="font-mono text-[14px] leading-relaxed text-theme-text/65 md:text-[16px]"
            />
          </div>

          <div className="flex flex-col gap-12 md:col-span-5 md:pl-2">
            <div>
              <h2 className={SIDE_HEADING}>{t.coreStack}</h2>
              <div className="grid grid-cols-2 gap-6">
                <SkillList
                  title={t.languages}
                  skills={[
                    { name: "Java", Icon: JavaIcon },
                    { name: "Scala", Icon: ScalaIcon },
                    { name: "Python", Icon: PythonIcon },
                    { name: t.riscV, Icon: RiscVIcon },
                    { name: "Verilog", Icon: VerilogIcon },
                  ]}
                />
                <SkillList
                  title={t.skills}
                  skills={[
                    { name: "Arduino", Icon: ArduinoIcon },
                    { name: "Latex", Icon: LatexIcon },
                    { name: "Blender", Icon: BlenderIcon },
                    { name: "Photoshop", Icon: PhotoshopIcon, onClick: handlePhotoshopTap },
                    { name: t.webDesign, Icon: DesignIcon },
                  ]}
                />
              </div>
            </div>

            <div>
              <h2 className={SIDE_HEADING}>{t.gateway}</h2>
              <GatewayLink to="/contact">{t.nav.contact}</GatewayLink>
              <GatewayLink to="/portfolio">{t.nav.portfolio}</GatewayLink>
            </div>
          </div>
        </motion.div>
      </div>

      <ScrollInvite label={t.scroll} />
    </section>
  );
}
