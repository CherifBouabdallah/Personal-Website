import { useEffect } from "react";
import { metaFor, SITE_URL } from "../data/routes";

function upsert(selector: string, create: () => HTMLElement, attribute: string, value: string | null) {
  const existing = document.head.querySelector<HTMLElement>(selector);
  if (value === null) {
    existing?.remove();
    return;
  }
  const el = existing ?? document.head.appendChild(create());
  el.setAttribute(attribute, value);
}

const meta = (name: string) => () => Object.assign(document.createElement("meta"), { name });
const link = (rel: string) => () => Object.assign(document.createElement("link"), { rel });

/**
 * Keeps the title, description and canonical right as the visitor moves between
 * routes. The first load already has them: the server sends one HTML file per route.
 */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    const { title, description, path, canonical, noindex } = metaFor(pathname);
    document.title = title;
    upsert('meta[name="description"]', meta("description"), "content", description);
    upsert('meta[name="robots"]', meta("robots"), "content", noindex ? "noindex" : null);
    upsert('link[rel="canonical"]', link("canonical"), "href", noindex ? null : SITE_URL + (canonical ?? path));
  }, [pathname]);
}
