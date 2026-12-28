import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { NOT_FOUND_META, ROUTES, SITE_NAME, SITE_URL, type RouteMeta } from "./src/data/routes.ts";

const HEAD_SLOT = "<!--route-head-->";

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function renderHead({ title, description, image, path: routePath, canonical, noindex }: RouteMeta) {
  const url = SITE_URL + (canonical ?? routePath);
  const t = escapeAttr(title);
  const d = escapeAttr(description);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:image" content="${SITE_URL}${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
}

/**
 * Writes one HTML file per route (vortex.html, 404.html, ...), identical except
 * for its <head>. The host serves them by path; the app takes over from there.
 */
function routeHtml(): Plugin {
  let outDir = "dist";
  let building = false;
  return {
    name: "route-html",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      building = config.command === "build";
    },
    transformIndexHtml(html) {
      return building ? html : html.replace(HEAD_SLOT, renderHead(ROUTES[0]));
    },
    closeBundle() {
      if (!building) return;
      const template = readFileSync(path.join(outDir, "index.html"), "utf8");
      if (!template.includes(HEAD_SLOT)) throw new Error(`index.html lost its ${HEAD_SLOT} slot`);
      for (const route of [...ROUTES, NOT_FOUND_META]) {
        const file = route.path === "/" ? "index.html" : `${route.path.slice(1)}.html`;
        writeFileSync(path.join(outDir, file), template.replace(HEAD_SLOT, () => renderHead(route)));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), routeHtml()],
  server: {
    // DISABLE_HMR=true turns off HMR and file watching, so agent edits don't
    // make the page flicker or burn CPU.
    hmr: process.env.DISABLE_HMR !== "true",
    watch: process.env.DISABLE_HMR === "true" ? null : {},
  },
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        // Libraries change far less often than the site: keep them in their own
        // files so a deploy doesn't invalidate them in visitors' caches.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "vendor-react";
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return "vendor-motion";
          if (/node_modules\/gsap\//.test(id)) return "vendor-gsap";
        },
      },
    },
  },
});
