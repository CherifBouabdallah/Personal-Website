import { lazyPage, type LazyPage } from "../lib/lazyPage";
import type { Translation } from "./translations";

export interface ProjectPageProps {
  /** True inside the portfolio modal, where the page scrolls in a box instead of the window. */
  isPreview?: boolean;
}

export interface Project {
  id: string;
  number: string;
  title: string;
  /** Standalone route of the full page. */
  path: string;
  Page: LazyPage<ProjectPageProps>;
  /** Key of the translated category label. */
  category: keyof Translation["categories"];
  /** Small screenshot shown next to the index on hover. */
  poster: string;
  /** Backdrop while the card grows into the modal: the page's own background. */
  background: string;
}

export const PROJECTS: Project[] = [
  {
    id: "campusdrop",
    number: "01",
    title: "CampusDrop",
    path: "/campusdrop",
    Page: lazyPage(() => import("../pages/CampusDrop")),
    category: "product",
    poster: "/images/campusdrop/thumb.webp",
    background: "#1B1517",
  },
  {
    id: "olympus",
    number: "02",
    title: "Olympus FC",
    path: "/soccer-team",
    Page: lazyPage(() => import("../pages/olympus/Olympus")),
    category: "webDesign",
    poster: "/images/soccer-team/thumb.webp",
    background: "#F4EFE4",
  },
  {
    id: "vortex",
    number: "03",
    title: "Vortex",
    path: "/vortex",
    Page: lazyPage(() => import("../pages/vortex/Vortex")),
    category: "creativeTech",
    poster: "/images/vortex/thumb.webp",
    background: "#141212",
  },
  {
    id: "kiri",
    number: "04",
    title: "Kiri Ramen",
    path: "/noodle-place",
    Page: lazyPage(() => import("../pages/kiri/KiriRamen")),
    category: "gastronomy",
    poster: "/images/noodle-place/thumb.webp",
    background: "#121212",
  },
];
