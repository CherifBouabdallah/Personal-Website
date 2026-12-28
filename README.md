# Cherif Bouabdallah - Personal Website & Sandbox

A high-fidelity, premium personal website, creative showcase, and interactive engineering sandbox demonstrating fluid web mechanics, physics-based motion, and bespoke user interfaces.

## 🚀 Technologies

- **Core**: React 19, TypeScript (strict), Vite 8, no SSR, no backend
- **Routing**: React Router v7. `/`, `/portfolio` and `/contact` are sections of one scrolling page; `/campusdrop`, `/soccer-team`, `/vortex` and `/noodle-place` are standalone projects, each loaded on demand
- **Styling**: Tailwind CSS v4 (tokens in `src/index.css`)
- **Animation**: Framer Motion; GSAP/ScrollTrigger on the Olympus FC page only; Lenis for smooth scrolling
- **Hosting**: Vercel (`vercel.json`), or a self-hosted Nginx box via `deploy.sh`

## 📂 Project Structure

- `src/App.tsx`: shell (preloader, navbar, routes)
- `src/data/`: routes and their metadata, projects, sections, en/fr copy
- `src/lib/`, `src/hooks/`: language, scrolling, motion settings, page metadata, webfonts
- `src/components/`: shared UI and text reveals
- `src/pages/`: the main page's sections, and one folder per demo project
- `public/m/`: generated client mockups (don't edit by hand)

See `CLAUDE.md` for full architecture notes and `DESIGN.md` for the design system.

## 🛠️ Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Dev Server** (binds `0.0.0.0:3000`):
   ```bash
   npm run dev
   ```

3. **Type-check**:
   ```bash
   npm run lint
   ```

4. **Build Static Site**:
   ```bash
   npm run build
   ```
