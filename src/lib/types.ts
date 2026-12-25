export type BusinessTypeId =
  | "coffee"
  | "restaurant"
  | "dental"
  | "chiro"
  | "yoga"
  | "realestate"
  | "boutique";

export type StyleId =
  | "line-art"
  | "botanical"
  | "street-pop"
  | "vintage"
  | "watercolor"
  | "geometric"
  | "boston"
  | "brand";

export type PaletteId =
  | "harbor"
  | "southie"
  | "clinic"
  | "roast"
  | "studio"
  | "pop"
  | "forest"
  | "ink"
  | "custom";

export type BlendMode = "auto" | "multiply" | "overlay" | "paint" | "soft-light";

export type WallTone = "light" | "mid" | "dark";

export type Palette = {
  id: PaletteId;
  name: string;
  bg: string;
  ink: string;
  accent: string;
  secondary: string;
  highlight: string;
};

export type WallBox = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type SampleWall = {
  id: string;
  name: string;
  src: string;
  businessType: BusinessTypeId;
  box: WallBox;
  defaultName: string;
  defaultPalette: PaletteId;
};

export type StudioFonts = {
  display: string;
  sans: string;
  poster: string;
  marker: string;
  elegant: string;
};

export type MuralInput = {
  styleId: StyleId;
  businessType: BusinessTypeId;
  businessName: string;
  tagline: string;
  palette: Palette;
  variation: number;
  seed: number;
  width: number;
  height: number;
  fonts: StudioFonts;
  logo?: CanvasImageSource | null;
  wallTone?: WallTone;
};

export type LeadRecord = {
  id: string;
  createdAt: string;
  ownerName: string;
  businessName: string;
  contact: string;
  wallSize: string;
  notes: string;
  styleId: string;
  styleName: string;
  businessType: string;
  tagline: string;
  paletteId: string;
  mode: string;
  thumbnailUrl: string | null;
};
