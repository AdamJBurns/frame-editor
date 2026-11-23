import { hexToHsva } from "@/lib/color";
import type { Doc, TokenGroup } from "./types";

const token = (name: string, hex: string) => ({ id: name, name, color: hexToHsva(hex) });

const TOKEN_GROUPS: TokenGroup[] = [
  {
    id: "bg-neutral",
    name: "bg-neutral",
    tokens: [
      token("neutral-900", "#141414"),
      token("neutral-800", "#1E1E1E"),
      token("neutral-500", "#737373"),
      token("neutral-0", "#FFFFFF"),
    ],
  },
];

/** The frame as the design shows it, with its fill linked to neutral-800, centred on its page. */
export const INITIAL_DOC: Doc = {
  nextId: 1,
  tokenGroups: TOKEN_GROUPS,
  page: { name: "Desktop", width: 1024, height: 640 },
  frame: {
    name: "Frame",
    x: 284,
    y: 170,
    alignX: null,
    alignY: null,
    width: 457,
    height: 300,
    layout: {
      type: "stack",
      align: "center",
      distribute: "center",
      columns: 2,
      rows: 2,
      paddingX: 0,
      paddingY: 0,
      gap: 0,
      clip: true,
    },
    fill: {
      type: "solid",
      color: hexToHsva("#1E1E1E"),
      tokenId: "neutral-800",
      stops: [],
      angle: 180,
      image: null,
    },
    opacity: 100,
    radius: 8,
    transform: { rotate: 0, scale: 100, skewX: 0, skewY: 0 },
    effect: { type: "drop-shadow", x: 0, y: 4, blur: 12, spread: 0 },
    overlay: { trigger: "tap", position: "center", dim: true },
    cursor: "pointer",
    enabled: { transform: false, effect: false, overlay: false, cursor: false },
    children: [
      { id: "tile-1", name: "Tile 1", width: 120, height: 56, color: "#7c3aed" },
      { id: "tile-2", name: "Tile 2", width: 168, height: 56, color: "#8b5cf6" },
      { id: "tile-3", name: "Tile 3", width: 96, height: 56, color: "#a78bfa" },
    ],
  },
};
