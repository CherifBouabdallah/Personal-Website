import { lazy, Suspense, useCallback, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader";
import { PROJECTS } from "./data/projects";
import { metaFor, normalizePath, NOT_FOUND_META } from "./data/routes";
import { SECTIONS, sectionForPath } from "./data/sections";
import { useNavbarVisible } from "./hooks/useNavbarVisible";
import { usePageMeta } from "./hooks/usePageMeta";
import { lazyPage } from "./lib/lazyPage";
import { EASE_ENTER } from "./lib/motion";
import { scrollToTop, useSmoothScroll } from "./lib/scroll";
import MainPage from "./pages/MainPage";

const NotFound = lazyPage(() => import("./pages/NotFound"));
const Canopy = lazy(() => import("./canopy/Canopy"));
const Secret101 = lazyPage(() => import("./pages/Secret101"));

export default function App() {
  const [ready, setReady] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);

  const path = normalizePath(useLocation().pathname);
  const section = sectionForPath(path);
  const showNavbar = section !== null || metaFor(path) === NOT_FOUND_META;

  const navbarVisible = useNavbarVisible();

  usePageMeta(path);
  useSmoothScroll(ready);

  // Standalone pages always open at the top. The main page picks its own section.
  useLayoutEffect(() => {
    if (section === null) scrollToTop();
  }, [path, section]);

  return (
    <div className="relative isolate min-h-screen bg-theme-bg">
      <AnimatePresence>{!ready && <Preloader key="preloader" onDone={handleReady} />}</AnimatePresence>

      {ready && (
        <ErrorBoundary>
          <AnimatePresence>
            {showNavbar && (
              <motion.header
                key="navbar"
                initial={{ opacity: 0, y: -15 }}
                animate={navbarVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -40 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.5, ease: EASE_ENTER }}
                className={`pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center focus-within:!transform-none focus-within:!opacity-100 md:top-8 ${navbarVisible ? "" : "[&_nav]:pointer-events-none"}`}
              >
                <Navbar activeSection={section} />
              </motion.header>
            )}
          </AnimatePresence>

          {showNavbar && (
            <Suspense fallback={null}>
              <Canopy />
            </Suspense>
          )}

          <Suspense fallback={null}>
            <Routes>
              {SECTIONS.map(({ id, path }) => (
                <Route key={id} path={path} element={<MainPage />} />
              ))}
              {PROJECTS.map(({ id, path, Page }) => (
                <Route key={id} path={path} element={<Page />} />
              ))}
              <Route path="/secret101" element={<Secret101 />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      )}

      <Analytics />
      <SpeedInsights />
    </div>
  );
}
