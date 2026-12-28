import { Clock, Droplet, Flame, type LucideIcon } from "lucide-react";

export interface Bowl {
  name: string;
  jpName: string;
  price: string;
  broth: string;
  tare: string;
  oil: string;
  toppings: string;
  description: string;
  metrics: Record<string, string>;
  /** The small card that selects this bowl. */
  card: { title: string; teaser: string; label: string; Icon: LucideIcon };
}

export const BOWLS: Bowl[] = [
  {
    name: "KURO SHOYU",
    card: { title: "Kuro Shoyu", teaser: "Barrel-aged smoked soy sauce blended with rich duck fat broth and kombu dashi.", label: "BARREL AGED SHOYU", Icon: Droplet },
    jpName: "黒醤油ラーメン",
    price: "$24",
    broth: "36-Hour Duck & Dashi",
    tare: "Aged Smoked Soy",
    oil: "Black Garlic Mayu",
    toppings: "Smoked Duck Breast, Kyoto Negi, Ajitama, Charcoal Bamboo Shoot",
    description: "A dark, highly complex masterpiece. Fuses rich duck fats with an ultra-umami dashi blend, rounded by centuries-old barrel-aged shoyu and toasted black garlic.",
    metrics: { "Service Temp": "84°C", "Noodle Caliber": "1.8mm", "Egg Consistency": "Soft Center" }
  },
  {
    name: "TONKOTSU CRAFT",
    card: { title: "Tonkotsu Craft", teaser: "Rich pork marrow broth boiled continuously for 48 hours to create a velvet emulsion.", label: "48H SLOW BREW", Icon: Clock },
    jpName: "クラフト豚骨",
    price: "$22",
    broth: "48-Hour Heritage Pork Bone",
    tare: "White Sea Salt Shio",
    oil: "Aromatic Pork Lard",
    toppings: "Torched Chashu, Wood Ear Mushrooms, Aged Nori, Ajitama",
    description: "Rich, creamy, and heavily emulsified. Pork marrow bones are boiled continuously for two days to extract absolute depth, layered with high-heat toasted pork fat oil.",
    metrics: { "Service Temp": "86°C", "Noodle Caliber": "2.2mm", "Egg Consistency": "Custard" }
  },
  {
    name: "SPICY RED CLAY MISO",
    card: { title: "Spicy Miso", teaser: "Earth-toned base from three fermented misos, paired with toasted sesame oil and rayu.", label: "HEATING LEVEL 3", Icon: Flame },
    jpName: "赤土辛味噌",
    price: "$23",
    broth: "36-Hour Chicken & Ginger",
    tare: "Fermented Red Miso Paste",
    oil: "House-Charred Chili Rayu",
    toppings: "Minced Spicy Berkshire Pork, Fermented Bamboo Slices, Ajitama",
    description: "Earth-toned and packing a punch. Crafted from three fermented misos, paired with toasted sesame oil and a slow-steeped chili oil containing 15 spices.",
    metrics: { "Service Temp": "85°C", "Noodle Caliber": "2.0mm", "Egg Consistency": "Soft Center" }
  }
];

export const SIDES = [
  { name: "Smoked Duck Gyoza", price: "$12", description: "Pan-fried with a crispy skirt, served with black garlic dipping shoyu." },
  { name: "Charred Negi & Pork Cheek", price: "$14", description: "Tender pork jowl strips glazed in sweet sake reduction with charred wild onions." },
  { name: "Ajitama Tempura", price: "$8", description: "Soft-boiled egg crisp-fried in light tempura batter, finished with smoked sea salt." },
  { name: "Hokkaido Matcha Soft-Serve", price: "$10", description: "Organic stone-ground green tea gelato with puffed red rice and sesame honey." }
];

export const TESTIMONIALS = [
  {
    quote: "Kiri Ramen isn't just dinner; it's a monastic experience. Eating in absolute silence allows you to taste the broth in three distinct dimensions. Unparalleled mastery.",
    author: "René Takahara",
    title: "Chef & Food Anthropologist"
  },
  {
    quote: "An architectural marvel of flavor. The wabi-sabi minimalist setting aligns perfectly with the hyper-focused menu. That Kuro Shoyu broth is pure liquid gold.",
    author: "Evelyn Sterling",
    title: "Design Critic, Monocle"
  },
  {
    quote: "The noodles possess a perfect toothsome spring. Fusing local organic grains with ancient stone-milled rye yields a flavor profile that other ramen counters cannot replicate.",
    author: "Kensuke Sato",
    title: "Master Noodle Maker"
  }
];

export const INGREDIENTS = [
  "Aged Shoyu",
  "Kyoto Negi",
  "Chashu Smoke",
  "36h Broth",
  "Charcoal Bamboo Shoot",
  "Custard Ajitama",
  "Stone-milled Rye",
  "Grown in Hokkaido",
];

export const HOUSE_RULES = [
  "Reservations are release-only.",
  "8 guests per seating block.",
  "No digital screens at the counter.",
];

export const SEATINGS = ["18:00", "19:00", "20:00", "21:00"];
