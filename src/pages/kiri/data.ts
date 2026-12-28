export interface Bowl {
  id: string;
  name: string;
  jpName: string;
  price: string;
  description: string;
  /** Bottom of the bowl to the top. */
  layers: [label: string, value: string][];
  photo: string;
  /** The room takes on a little of the broth's color. */
  room: string;
}

export const BOWLS: Bowl[] = [
  {
    id: "shoyu",
    name: "Kuro Shoyu",
    jpName: "黒醤油",
    price: "$24",
    description:
      "Rich duck fat meets an ultra-umami dashi, rounded by barrel-aged shoyu and toasted black garlic.",
    layers: [
      ["Broth", "36-hour duck & dashi"],
      ["Tare", "Aged smoked soy"],
      ["Oil", "Black garlic mayu"],
      ["On top", "Smoked duck breast, Kyoto negi, ajitama"],
      ["Served at", "84 °C"],
    ],
    photo: "/images/noodle-place/bowl-shoyu.webp",
    room: "#110F0D",
  },
  {
    id: "tonkotsu",
    name: "Tonkotsu Craft",
    jpName: "豚骨",
    price: "$22",
    description:
      "Pork marrow bones at a rolling boil for two days, until the broth turns to cream. Finished with torched fat.",
    layers: [
      ["Broth", "48-hour heritage pork bone"],
      ["Tare", "White sea salt"],
      ["Oil", "Aromatic pork lard"],
      ["On top", "Torched chashu, wood ear, nori, ajitama"],
      ["Served at", "86 °C"],
    ],
    photo: "/images/noodle-place/bowl-tonkotsu.webp",
    room: "#1B1611",
  },
  {
    id: "miso",
    name: "Red Clay Miso",
    jpName: "赤味噌",
    price: "$23",
    description:
      "Three fermented misos, toasted sesame, and a chili oil that steeps slowly with fifteen spices.",
    layers: [
      ["Broth", "36-hour chicken & ginger"],
      ["Tare", "Fermented red miso"],
      ["Oil", "House-charred chili rayu"],
      ["On top", "Spicy minced Berkshire pork, chashu, ajitama"],
      ["Served at", "85 °C"],
    ],
    photo: "/images/noodle-place/bowl-miso.webp",
    room: "#1D0E09",
  },
];

export const SIDES = [
  { name: "Smoked Duck Gyoza", price: "$12", description: "Crisp skirt, black garlic dipping shoyu." },
  { name: "Charred Negi & Pork Cheek", price: "$14", description: "Glazed in a sweet sake reduction." },
  { name: "Ajitama Tempura", price: "$8", description: "Soft egg, light batter, smoked sea salt." },
  { name: "Hokkaido Matcha Soft-Serve", price: "$10", description: "Puffed red rice, sesame honey." },
];

/** What happens to a pot in 36 hours. */
export const HOURS = [
  { from: 0, text: "Cold water, duck bones, kombu. Nothing is rushed from here." },
  { from: 8, text: "The first skim. What was cloudy starts to clear." },
  { from: 18, text: "The fat rises and the fire goes down. Someone stays all night." },
  { from: 28, text: "Aged soy goes in. The kitchen smells of smoke and the sea." },
  { from: 35, text: "Noodles folded by hand, ninety seconds in the water. Then silence." },
];

export const PHILOSOPHY =
  "Our counter operates as a sanctuary. As steam rises, conversation fades. We cook in mist, and we serve in absolute silence so that each ingredient can be fully tasted without the noise of the digital world.";

export const HOUSE_RULES = [
  { title: "Eight seats", text: "One counter, one cook. Two seats a party at most." },
  { title: "Forty-five minutes", text: "Long enough for a bowl and the quiet after it." },
  { title: "No screens", text: "The broth stays hot for about eight minutes. Look at it." },
];

export const SEATINGS = ["18:00", "19:00", "20:00", "21:00"];
export const SEAT_COUNT = 8;
export const MAX_SEATS = 2;
