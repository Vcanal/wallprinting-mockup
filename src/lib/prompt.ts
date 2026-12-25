import { getBusiness, getStyle } from "./catalog";
import type { BusinessTypeId, Palette, StyleId } from "./types";

export function buildMuralPrompt(input: {
  styleId: StyleId;
  businessType: BusinessTypeId;
  businessName: string;
  tagline: string;
  palette: Palette;
  hasLogo: boolean;
  variation: number;
}) {
  const style = getStyle(input.styleId);
  const business = getBusiness(input.businessType);
  const name = input.businessName.trim() || business.defaultName;
  const tagline = input.tagline.trim() || business.defaultTagline;

  return [
    "Edit this photograph of a real commercial interior. Paint a custom mural DIRECTLY onto the blank wall.",
    "Preserve the exact room: camera angle, architecture, lighting, shadows, furniture, floor, windows, plants, and wall texture.",
    "Do not add people. Do not change furniture or crop the scene. Keep objects in front of the wall unobstructed.",
    "The mural must look physically painted on the wall, following perspective, with pigment sitting in the brick, plaster, or drywall texture.",
    `Business type: ${business.label}.`,
    `Art style: ${style.name}. ${style.blurb}`,
    `Paint this exact business name on the wall: "${name}".`,
    `Paint this exact wall quote / tagline on the wall: "${tagline}".`,
    "Letter the business name and quote exactly as given. Do not rewrite, translate, or invent a different name or slogan.",
    `Brand palette: ink ${input.palette.ink}, accent ${input.palette.accent}, secondary ${input.palette.secondary}, highlight ${input.palette.highlight}.`,
    input.hasLogo
      ? "A logo image is included as a second reference. Incorporate that logo faithfully into the mural without inventing a different mark."
      : "If no logo is provided, create a tasteful wordmark from the business name.",
    `Variation ${input.variation + 1}: keep the same style, but change composition, motif placement, and lettering layout so it feels like a distinct mural option.`,
    "Photorealistic commercial wall-printing mockup, print-ready, no watermark, no UI, no extra captions.",
  ].join(" ");
}
