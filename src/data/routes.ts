/**
 * Every route the site serves, with its <head> metadata. Single source of
 * truth: vite.config.ts writes one HTML file per route from this list (so
 * crawlers and link previews see the right tags without running JS), and
 * usePageMeta keeps the tags right during in-app navigation.
 *
 * Adding a route? Also add it to the page list in vercel.json and
 * nginx-default.conf: anything not listed there is a real 404.
 */
export const SITE_URL = "https://cherifbouabdallah.dev";
export const SITE_NAME = "Cherif Bouabdallah";

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** Social preview image, relative to SITE_URL. */
  image: string;
  /** Defaults to `path`. The three main sections are one page, so they share "/". */
  canonical?: string;
  noindex?: boolean;
}

const HOME_DESCRIPTION =
  "Personal portfolio and interactive engineering sandbox of Cherif Bouabdallah, a Computer Science student at EPFL specializing in creative front-ends, distributed systems, and graphic design.";
const HOME_IMAGE = "/images/shared/og.jpg";

export const ROUTES: RouteMeta[] = [
  { path: "/", title: SITE_NAME, description: HOME_DESCRIPTION, image: HOME_IMAGE },
  { path: "/portfolio", title: `Portfolio · ${SITE_NAME}`, description: HOME_DESCRIPTION, image: HOME_IMAGE, canonical: "/" },
  { path: "/contact", title: `Contact · ${SITE_NAME}`, description: HOME_DESCRIPTION, image: HOME_IMAGE, canonical: "/" },
  {
    path: "/campusdrop",
    title: `CampusDrop · ${SITE_NAME}`,
    description: "The marketing site for CampusDrop, a campus delivery product where students run each other's errands.",
    image: "/images/campusdrop/preview.webp",
    noindex: true, // a frame around the product's own site, which is the page to index
  },
  {
    path: "/soccer-team",
    title: `Olympus FC · ${SITE_NAME}`,
    description: "A redesign study for a professional football club, styled like a luxury matchday programme in ivory, ink, deep pine and champagne gold.",
    image: "/images/soccer-team/preview.webp",
  },
  {
    path: "/vortex",
    title: `Vortex · ${SITE_NAME}`,
    description: "A small operating system that lives in a web page: draggable windows, a spring lab, music composed live and a whirlpool of 40,000 particles.",
    image: "/images/vortex/preview.webp",
  },
  {
    path: "/noodle-place",
    title: `Kiri Ramen · ${SITE_NAME}`,
    description: "An eight-seat ramen counter, crafted in mist: wipe the steam off the glass, watch 36 hours of broth go by, pick your seat.",
    image: "/images/noodle-place/preview.webp",
  },
  { path: "/secret101", title: SITE_NAME, description: HOME_DESCRIPTION, image: HOME_IMAGE, noindex: true },
];

export const NOT_FOUND_META: RouteMeta = {
  path: "/404",
  title: `Not found · ${SITE_NAME}`,
  description: HOME_DESCRIPTION,
  image: HOME_IMAGE,
  noindex: true,
};

/** "/vortex/" and "/vortex" are the same page. */
export const normalizePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

export const metaFor = (pathname: string): RouteMeta =>
  ROUTES.find((route) => route.path === normalizePath(pathname)) ?? NOT_FOUND_META;
