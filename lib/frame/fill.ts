import { hsvToRgb, round, toCss, toHex, type Hsva } from "@/lib/color";
import type { ColorToken, Doc, Fill, GradientStop } from "./types";

export function findToken(doc: Doc, id: string): ColorToken | undefined {
  for (const group of doc.tokenGroups) {
    const token = group.tokens.find((t) => t.id === id);
    if (token) return token;
  }
  return undefined;
}

/** The solid colour in use, read through the linked token if there is one. */
export function solidColor(doc: Doc): Hsva {
  const { fill } = doc.frame;
  return (fill.tokenId && findToken(doc, fill.tokenId)?.color) || fill.color;
}

export const sortedStops = (stops: GradientStop[]) =>
  [...stops].sort((a, b) => a.offset - b.offset);

const stopList = (stops: GradientStop[]) =>
  sortedStops(stops)
    .map((s) => `${toCss(s.color)} ${round(s.offset * 100, 1)}%`)
    .join(", ");

/** A CSS background for the fill, as swatches show it. */
export function fillCss(fill: Fill, solid: ColorToken["color"]): string {
  switch (fill.type) {
    case "solid":
      return toCss(solid);
    case "linear":
      return `linear-gradient(${fill.angle}deg, ${stopList(fill.stops)})`;
    case "radial":
      return `radial-gradient(circle, ${stopList(fill.stops)})`;
    case "image":
      return fill.image ? `center / cover no-repeat url("${fill.image.src}")` : "transparent";
    default: {
      const unhandled: never = fill.type;
      return unhandled;
    }
  }
}

/** How the Styles row names the fill: its token, its hex code, or its kind. */
export function fillLabel(fill: Fill, solid: ColorToken["color"], token?: ColorToken): string {
  switch (fill.type) {
    case "solid":
      return token?.name ?? toHex(hsvToRgb(solid));
    case "linear":
      return "Linear";
    case "radial":
      return "Radial";
    case "image":
      return fill.image?.name ?? "Image";
    default: {
      const unhandled: never = fill.type;
      return unhandled;
    }
  }
}
