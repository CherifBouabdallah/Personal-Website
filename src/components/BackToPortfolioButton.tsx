import { Minimize2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../lib/language";
import { isPlainClick, useMorphNavigate } from "../lib/viewTransition";

/** The way out of a full-page project. Bottom corner: the top belongs to each demo's own header. */
export default function BackToPortfolioButton() {
  const { t } = useLanguage();
  const morphTo = useMorphNavigate();
  const { pathname } = useLocation();
  const label = `← ${t.nav.portfolio}`;
  return (
    <nav aria-label={label}>
      <a
        href="/portfolio"
        aria-label={label}
        title={label}
        onClick={(e) => {
          if (!isPlainClick(e)) return;
          e.preventDefault();
          morphTo("/portfolio", { state: { from: pathname } });
        }}
        className="fixed right-6 bottom-6 z-[200] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-md transition duration-300 hover:scale-110 hover:border-white/50 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Minimize2 size={14} aria-hidden />
      </a>
    </nav>
  );
}
