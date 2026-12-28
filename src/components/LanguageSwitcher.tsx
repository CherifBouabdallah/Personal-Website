import { Fragment } from "react";
import { motion } from "framer-motion";
import type { Language } from "../data/translations";
import { useLanguage } from "../lib/language";
import { SPRING_UNDERLINE, useMotionPrefs } from "../lib/motion";

const LANGUAGES: { code: Language; name: string }[] = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
];

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const { transition } = useMotionPrefs();

  return (
    <div className="flex items-center gap-3 font-mono text-[9px] tracking-[0.25em] select-none">
      {LANGUAGES.map(({ code, name }, i) => {
        const active = lang === code;
        return (
          <Fragment key={code}>
            {i > 0 && <span aria-hidden className="text-theme-text/25">/</span>}
            <button
              type="button"
              lang={code}
              title={name}
              aria-pressed={active}
              onClick={() => setLang(code)}
              // The ::before grows the tap area without moving anything.
              className={`relative cursor-pointer pb-1 uppercase transition-colors duration-300 before:absolute before:-inset-3 ${
                active ? "font-bold text-theme-text" : "text-theme-text/60 hover:text-theme-text/90"
              }`}
            >
              {code}
              {active && (
                <motion.span
                  layoutId="language-underline"
                  className="absolute inset-x-0 bottom-0 h-[1.5px] bg-theme-text"
                  transition={transition(SPRING_UNDERLINE)}
                />
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
