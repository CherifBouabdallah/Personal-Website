import { Minimize2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../lib/language";

/** The way out of a full-page project. Bottom corner: the top belongs to each demo's own header. */
export default function BackToPortfolioButton() {
  const { t } = useLanguage();
  const label = `← ${t.nav.portfolio}`;
  return (
    <nav aria-label={label}>
      <Link
        to="/portfolio"
        aria-label={label}
        title={label}
        className="fixed bottom-6 left-6 z-[200] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-md transition-colors duration-300 hover:border-white/50 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Minimize2 size={14} aria-hidden />
      </Link>
    </nav>
  );
}
