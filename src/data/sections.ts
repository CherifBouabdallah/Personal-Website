/** The sections of the main page, top to bottom. Each has its own URL. */
export const SECTIONS = [
  { id: "home", path: "/" },
  { id: "portfolio", path: "/portfolio" },
  { id: "contact", path: "/contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const sectionForPath = (path: string): SectionId | null =>
  SECTIONS.find((section) => section.path === path)?.id ?? null;
