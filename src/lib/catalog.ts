import type {
  BusinessTypeId,
  Palette,
  PaletteId,
  SampleWall,
  StyleId,
} from "./types";

export const BUSINESS_TYPES: {
  id: BusinessTypeId;
  label: string;
  short: string;
  defaultName: string;
  defaultTagline: string;
  defaultPalette: PaletteId;
}[] = [
  {
    id: "coffee",
    label: "Coffee Shop & Cafe",
    short: "Cafe",
    defaultName: "Southie Roast Coffee",
    defaultTagline: "Freshly Roasted Daily · Est. 2026",
    defaultPalette: "roast",
  },
  {
    id: "restaurant",
    label: "Restaurant & Bar",
    short: "Dining",
    defaultName: "Fort Point Table",
    defaultTagline: "Good food. Longer nights.",
    defaultPalette: "harbor",
  },
  {
    id: "dental",
    label: "Dental & Medical Clinic",
    short: "Clinic",
    defaultName: "Seaport Dental",
    defaultTagline: "Care that feels calm.",
    defaultPalette: "clinic",
  },
  {
    id: "chiro",
    label: "Chiropractic & Physical Therapy",
    short: "Therapy",
    defaultName: "West Broadway Spine",
    defaultTagline: "Move well. Live well.",
    defaultPalette: "clinic",
  },
  {
    id: "yoga",
    label: "Yoga / Pilates / Fitness",
    short: "Studio",
    defaultName: "Southie Yoga",
    defaultTagline: "Breathe in. Begin again.",
    defaultPalette: "studio",
  },
  {
    id: "realestate",
    label: "Real Estate Office",
    short: "Realty",
    defaultName: "Harbor & Main Realty",
    defaultTagline: "Find the place that feels like home.",
    defaultPalette: "southie",
  },
  {
    id: "boutique",
    label: "Boutique / Other",
    short: "Boutique",
    defaultName: "West Broadway Goods",
    defaultTagline: "Made for this neighborhood.",
    defaultPalette: "ink",
  },
];

export const ART_STYLES: {
  id: StyleId;
  name: string;
  blurb: string;
}[] = [
  {
    id: "line-art",
    name: "Minimalist Line Art",
    blurb: "Fine continuous lines, quiet space, gallery calm.",
  },
  {
    id: "botanical",
    name: "Botanical & Organic Mural",
    blurb: "Layered leaves, ferns, and garden movement.",
  },
  {
    id: "street-pop",
    name: "Bold Street / Pop Mural",
    blurb: "High-contrast color, halftone, and poster energy.",
  },
  {
    id: "vintage",
    name: "Vintage Typography & Signage",
    blurb: "Painted-sign lettering, rules, and neighborhood charm.",
  },
  {
    id: "watercolor",
    name: "Soft Watercolor Wash",
    blurb: "Wet blooms, translucent pigment, gentle edges.",
  },
  {
    id: "geometric",
    name: "Geometric Modern",
    blurb: "Bauhaus shapes, crisp grids, architectural rhythm.",
  },
  {
    id: "boston",
    name: "Local Boston / Southie Landmark Scene",
    blurb: "Harbor light, brick, and a South Boston skyline.",
  },
  {
    id: "brand",
    name: "Clean Brand Logo & Mission Wall",
    blurb: "Logo, name, and mission in a refined lockup.",
  },
];

export const PALETTES: Palette[] = [
  {
    id: "harbor",
    name: "Harbor Ink",
    bg: "#f3ead8",
    ink: "#1c2430",
    accent: "#c46a45",
    secondary: "#3d6b7a",
    highlight: "#e8c872",
  },
  {
    id: "southie",
    name: "Southie Brick",
    bg: "#f6efe4",
    ink: "#2a211c",
    accent: "#b4452f",
    secondary: "#6b4a32",
    highlight: "#d9b48a",
  },
  {
    id: "clinic",
    name: "Clinic Calm",
    bg: "#f4f7f5",
    ink: "#24302c",
    accent: "#5f8f7d",
    secondary: "#8aa4b5",
    highlight: "#d7e4dc",
  },
  {
    id: "roast",
    name: "Cafe Roast",
    bg: "#f7efe4",
    ink: "#2b1d16",
    accent: "#8a4b2f",
    secondary: "#c4894a",
    highlight: "#e6c9a0",
  },
  {
    id: "studio",
    name: "Studio Light",
    bg: "#faf6f1",
    ink: "#2c2826",
    accent: "#c9898a",
    secondary: "#8b9a7d",
    highlight: "#ead9c8",
  },
  {
    id: "pop",
    name: "Street Pop",
    bg: "#fff4d6",
    ink: "#111111",
    accent: "#ff3d6e",
    secondary: "#2f6bff",
    highlight: "#ffd23f",
  },
  {
    id: "forest",
    name: "Garden Forest",
    bg: "#f3f0e6",
    ink: "#1d2a22",
    accent: "#2f6b4f",
    secondary: "#c4a15a",
    highlight: "#dfe8d8",
  },
  {
    id: "ink",
    name: "Gallery Ink",
    bg: "#f7f4ee",
    ink: "#161616",
    accent: "#161616",
    secondary: "#6d675f",
    highlight: "#d8d2c8",
  },
];

export const SAMPLE_WALLS: SampleWall[] = [
  {
    id: "brick-coffee",
    name: "Brick Coffee Shop Wall",
    src: "/samples/brick-coffee.jpg",
    businessType: "coffee",
    box: { x: 0.18, y: 0.08, w: 0.66, h: 0.56 },
    defaultName: "Southie Roast Coffee",
    defaultPalette: "roast",
  },
  {
    id: "dental-clinic",
    name: "Clean Dental / Clinic Waiting Room",
    src: "/samples/dental-clinic.jpg",
    businessType: "dental",
    box: { x: 0.38, y: 0.08, w: 0.54, h: 0.56 },
    defaultName: "Seaport Dental",
    defaultPalette: "clinic",
  },
  {
    id: "yoga-studio",
    name: "Bright Yoga Studio Wall",
    src: "/samples/yoga-studio.jpg",
    businessType: "yoga",
    box: { x: 0.16, y: 0.08, w: 0.68, h: 0.56 },
    defaultName: "Southie Yoga",
    defaultPalette: "studio",
  },
  {
    id: "restaurant",
    name: "Modern Restaurant Wall",
    src: "/samples/restaurant.jpg",
    businessType: "restaurant",
    box: { x: 0.14, y: 0.07, w: 0.72, h: 0.54 },
    defaultName: "Fort Point Table",
    defaultPalette: "harbor",
  },
];

export const DEFAULT_WALL_BOX = { x: 0.14, y: 0.1, w: 0.72, h: 0.52 };

export function getPalette(
  id: PaletteId,
  custom?: Pick<Palette, "accent" | "secondary" | "ink">,
): Palette {
  if (id === "custom" && custom) {
    return {
      id: "custom",
      name: "Custom Brand",
      bg: "#f6f1e8",
      ink: custom.ink,
      accent: custom.accent,
      secondary: custom.secondary,
      highlight: custom.accent,
    };
  }
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];
}

export function getStyle(id: StyleId) {
  return ART_STYLES.find((style) => style.id === id) ?? ART_STYLES[0];
}

export function getBusiness(id: BusinessTypeId) {
  return BUSINESS_TYPES.find((item) => item.id === id) ?? BUSINESS_TYPES[0];
}

export function displayName(name: string, fallback = "Your Business") {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function displayTagline(tagline: string, businessType: BusinessTypeId) {
  const trimmed = tagline.trim();
  return trimmed.length > 0 ? trimmed : getBusiness(businessType).defaultTagline;
}
