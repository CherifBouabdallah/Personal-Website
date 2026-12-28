import BackToPortfolioButton from "../components/BackToPortfolioButton";
import type { ProjectPageProps } from "../data/projects";

/**
 * CampusDrop's marketing site is one page of its own app (RunmiGrow repo), so
 * this frames the live deploy instead of forking ~3k lines that would rot: the
 * portfolio always shows the shipped site. Its CSP allows framing from here.
 */
export default function CampusDrop({ isPreview = false }: ProjectPageProps) {
  return (
    <main data-morph={isPreview ? undefined : ""} className={`${isPreview ? "absolute" : "fixed"} inset-0 bg-[#1B1517]`}>
      {!isPreview && <BackToPortfolioButton />}
      <iframe
        src="https://runmigrow.vercel.app/"
        title="CampusDrop"
        className="h-full w-full border-0"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      />
    </main>
  );
}
