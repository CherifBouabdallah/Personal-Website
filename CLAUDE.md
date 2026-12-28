# CLAUDE.md — Project Memory & Guidelines

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 1. Project Overview & Stack

Cherif Bouabdallah's personal website: a premium, editorial-styled showcase and interactive engineering sandbox. See `PRODUCT.md` for brand/purpose and `DESIGN.md` for the full design system.

- **Core Stack:** React 19 + TypeScript 5.8 (strict) + Vite 8, React Router DOM v7 (SPA, no SSR). Lenis for smooth scrolling.
- **Styling:** Tailwind CSS v4 (CSS-first config, no `tailwind.config.js`; tokens live in the `@theme` block of `src/index.css`), `lucide-react` icons. Animation is Framer Motion everywhere, except the Olympus page, which also uses GSAP/ScrollTrigger for its scroll-scrubbed effects. **Don't import GSAP outside `src/pages/olympus/`**: it's 44 KB gzipped and only loads with that page.
- **Backend / Automations:** None. Fully static site — no API server, no n8n integrations, no custom systemd services (deploy script only reloads nginx).
- **Environment:** Dual-boot development (Windows/Debian Linux), running behind Tailscale networks where relevant. Dev server binds `0.0.0.0:3000` so it's reachable across the tailnet.

## 2. Frequent Development Commands

- **Dev Server:** `npm run dev` — Vite on port 3000, `--host=0.0.0.0`
- **Build Command:** `npm run build` — type-check, then production build to `dist/` (a type error fails the build, and so the deploy)
- **Lint/Format:** `npm run lint` — type-check only (`tsc --noEmit`). There is no ESLint/Prettier config and no test suite; `npm run lint` + manual browser verification is the correctness bar.
- **Scripts:**
  - `npm run preview` — serve the production build locally
  - `npm run clean` — remove `dist/`
  - `deploy.sh` — production deploy on the target host (see §4)

## 3. Code Style & Architecture Guardrails

- **Naming Conventions:** PascalCase for component/page files (`Navbar.tsx`), camelCase `useX` for hooks (`useRouteFonts.ts`), camelCase for functions/variables, lowercase for data/lib modules (`translations.ts`, `motion.ts`).
- **Design System Rules:** Read `DESIGN.md` before touching visual styling — "The Forest Sanctuary": forest green `#223D27` background (must stay), warm alabaster `#F6F0DF` text, serif display font *Maghfirea* for statements only, monospace for labels. Hard rules: no neon, no glassmorphism, no sketchy SVGs, max 24px card rounding. Prefer stark contrast and clean layouts. Respect `prefers-reduced-motion` when adding new motion (per `PRODUCT.md`).
- **TypeScript:** strict, no `any`. Prefer theme tokens (`bg-theme-bg`, `text-theme-text`, `text-kiri-accent`…) over hardcoded hex values. Text must pass 4.5:1: on the green that's `text-theme-text/65` or stronger, on the cream `text-theme-bg/75`.
- **Directory Mapping:**
  - `src/App.tsx` — shell: preloader, navbar, routes. No global state here.
  - `src/data/` — `routes.ts` (every URL + its title/description/social image), `sections.ts` (Home/Portfolio/Contact), `projects.ts` (portfolio entries + their lazy pages), `translations.ts` (en/fr copy; TypeScript fails if one language misses a key)
  - `src/lib/` — `language.tsx` (`useLanguage()` → `{ lang, setLang, t }`), `scroll.ts` (the only file that touches Lenis), `motion.ts` (easings, springs, `useMotionPrefs()`), `lazyPage.ts` (`React.lazy` + `preload()`)
  - `src/canopy/` — the light over the main page and the 404: `sun.ts` (where the sun is over Lausanne → color, strength), `branches.ts` (the tree), `renderer.ts` (two WebGL2 passes), `Canopy.tsx` (wind, cursor, frame-rate fallback). `?light=18.5` in the address shows the site at 18:30.
  - `src/hooks/` — `usePageMeta.ts`, `useNavbarVisible.ts`, `useMediaQuery.ts`, `useFonts.ts` (true once a page's fonts are usable)
  - `src/components/` — shared UI. Text reveals: `SplitLine` (words drop in), `CharRise` (characters rise), `WordReveal` (paragraphs)
  - `src/pages/` — `MainPage.tsx` composes `Home`, `Portfolio`, `Contact`. Demo projects have a folder each: `vortex/` (a small working OS: `Desktop.tsx` = window manager, `Field.tsx` = particles, `music.ts` = synth, `apps/`), `olympus/` (route `/soccer-team`), `kiri/` (route `/noodle-place`). `CampusDrop.tsx` frames the live site.
  - `public/m/` — client mockups, written and pushed by a script on the home server. **Never edit or delete by hand**; `robots.txt` must keep `Disallow: /m/`.
- **Architecture notes worth knowing before editing:**
  - **Layers under the canopy:** it's a fixed transparent canvas at `z-10`. Section backgrounds and big headlines stay below it (that's how leaves fall on them); anything people read or click goes in a `relative z-20` block. A new cream section needs its bounds passed to the shader like `#portfolio`'s.
  - **Scroll-linked `useTransform` ranges must run from 0 to 1.** The browser runs opacity and clip-path itself and invents missing ends: `[0.2, 0.7] → [1, 0]` fades back in after 0.7.
  - **`data-morph`** marks the element that grows into the next page (`lib/viewTransition.ts`). At most one per page may have it.
  - **The URL is the source of truth for sections.** Links and back/forward scroll to the section; scrolling replaces the URL (`MainPage.tsx`). Use `<Link>`, never `history.pushState`.
  - **One HTML file per route.** The `routeHtml` plugin in `vite.config.ts` writes `dist/<route>.html` with that route's tags, plus `404.html`. **A new route goes in three places:** `src/data/routes.ts`, the list in `vercel.json`, the list in `nginx-default.conf`. There is deliberately no catch-all rewrite: a missing file must be a real 404, otherwise a missing `/assets/*.js` returns HTML that browsers cache for a year.
  - **Project pages render twice:** full page at their route, and in the portfolio modal with `isPreview`, where they scroll inside a box. `fixed` elements and window-scroll effects need the `isPreview` branch.
  - **Card → modal morph** is a shared `layoutId`. The thumbnail must be mounted before the modal opens, or the modal ends up invisible (see the comment there).
  - **Preloader** only waits for the display font, 1.5 s at most. Don't add images to it.
  - **Fonts:** a demo page's fonts are `@fontsource-variable/*` imports in its own CSS, so they load with the page. Kiri's Cabinet Grotesk comes from Fontshare (`useHostedFont`), which returns only the first family of a request: one family per URL.
  - **Demo pages:** wrap content in `ScrollBox` and use `useBoxScroll` / `useBoxScrollTo` (`lib/scrollBox.tsx`), so scroll effects work in the window and in the preview. "One screen" is `h-(--screen)`, not `100vh`.
  - **WebGL** is always opened with `openOnGpu` (`lib/webgl.ts`): without a real graphics card every canvas is skipped, and each page must look finished without it.
  - `DISABLE_HMR=true` disables HMR and file watching (used by agents to prevent flicker); don't remove.

## 4. Deployment & Infrastructure Notes

Two independent deployment paths exist — check which is actually current before changing routing/cache behavior:

1. **Self-hosted Nginx (Debian):** `deploy.sh`, run manually on the target host. It is **destructive**: `git fetch` + `git reset --hard origin/main` + `git clean -fd` (local changes on the host are wiped), then `npm ci`, `npm run build`, copies `nginx-default.conf` to `/etc/nginx/sites-available/default` (route → HTML file mapping), rsyncs `dist/` → `/var/www/html` with `--delete` (zero-downtime sync), and `systemctl reload nginx`.
2. **Vercel:** deploys every push to `main`. `vercel.json` maps each route to its HTML file and sets cache and security headers (immutable 1-year cache for `/assets/`, 1-week for fonts/images).

Don't assume one path implies the other is unused.
