export type Language = "en" | "fr";

export interface Translation {
  nav: { home: string; portfolio: string; contact: string; label: string };
  /** `*...*` marks the passage set in serif italics. */
  monologue: string;
  background: string;
  coreStack: string;
  languages: string;
  skills: string;
  gateway: string;
  riscV: string;
  webDesign: string;
  scroll: string;
  /** Names of the light in Lausanne, by height of the sun. */
  light: { note: string; night: string; dawn: string; golden: string; day: string; dusk: string };

  portfolioIntro: string;
  openProject: string;
  openFullPage: string;
  close: string;
  categories: { product: string; webDesign: string; creativeTech: string; gastronomy: string };

  writeEmail: string;
  copyAddress: string;
  copyLink: string;
  copied: string;
  copyFailed: string;
  visit: string;

  notFound: string;
  /** `{path}` is replaced by the address that was requested. */
  notFoundMessage: string;
  backHome: string;
}

export const TRANSLATIONS: Record<Language, Translation> = {
  en: {
    nav: { home: "Home", portfolio: "Portfolio", contact: "Contact", label: "Main" },
    monologue:
      "I am a computer science student and I enjoy designing many things, from websites and book covers to sports jerseys and more. I love playing sports and learning new skills. *I build performant front-ends, back-ends, and interactive pages that feel premium.* If you need a website for your business, you can find my contact info at the bottom of the page.",
    background:
      "Currently pursuing Computer Science at EPFL, Lausanne. Having mentored two kids in math and physics, I helped them get the grades they wanted.",
    coreStack: "01 / Core Stack",
    languages: "Languages",
    skills: "Skills",
    gateway: "02 / Gateway",
    riscV: "Risc-V Assembly",
    webDesign: "Creative Web Design",
    scroll: "Scroll",
    light: {
      note: "The light on this page follows the sun in Lausanne",
      night: "moonlight",
      dawn: "first light",
      golden: "low sun",
      day: "daylight",
      dusk: "dusk",
    },

    portfolioIntro: "My personal projects along with client issued ones, mainly websites and school projects.",
    openProject: "Open project",
    openFullPage: "Open full page",
    close: "Close preview",
    categories: {
      product: "Product & Web",
      webDesign: "Web Design",
      creativeTech: "Creative Tech",
      gastronomy: "Gastronomy & Brand",
    },

    writeEmail: "Write",
    copyAddress: "Copy",
    copyLink: "Copy link",
    copied: "Copied!",
    copyFailed: "Select it above",
    visit: "Go to page",

    notFound: "Not Found",
    notFoundMessage: "The page {path} was not found on this server.",
    backHome: "Return to home page",
  },
  fr: {
    nav: { home: "Accueil", portfolio: "Portfolio", contact: "Contact", label: "Principale" },
    monologue:
      "Je suis étudiant en informatique et j'aime concevoir toutes sortes de choses, des sites web aux couvertures de livres en passant par les maillots de sport. J'aime pratiquer du sport et apprendre de nouvelles compétences. *Je conçois des front-ends, des back-ends et des pages interactives performants, au rendu premium.* Si vous avez besoin d'un site web pour votre entreprise, vous trouverez mes coordonnées en bas de la page.",
    background:
      "Actuellement étudiant en informatique à l'EPFL, Lausanne. Ayant encadré deux enfants en mathématiques et en physique, je les ai aidés à obtenir les notes qu'ils visaient.",
    coreStack: "01 / Stack Technique",
    languages: "Langages",
    skills: "Compétences",
    gateway: "02 / Passerelle",
    riscV: "Assembleur Risc-V",
    webDesign: "Design Web Créatif",
    scroll: "Défiler",
    light: {
      note: "La lumière de cette page suit le soleil à Lausanne",
      night: "clair de lune",
      dawn: "aube",
      golden: "soleil bas",
      day: "plein jour",
      dusk: "crépuscule",
    },

    portfolioIntro:
      "Mes projets personnels ainsi que des projets clients, principalement des sites web et des projets universitaires.",
    openProject: "Ouvrir le projet",
    openFullPage: "Ouvrir en pleine page",
    close: "Fermer l'aperçu",
    categories: {
      product: "Produit & Web",
      webDesign: "Design Web",
      creativeTech: "Tech Créative",
      gastronomy: "Gastronomie & Image",
    },

    writeEmail: "Écrire",
    copyAddress: "Copier",
    copyLink: "Copier le lien",
    copied: "Copié !",
    copyFailed: "Sélectionnez-le",
    visit: "Voir la page",

    notFound: "Introuvable",
    notFoundMessage: "La page {path} n'existe pas sur ce serveur.",
    backHome: "Retour à l'accueil",
  },
};
