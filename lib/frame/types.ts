import type { Hsva } from "@/lib/color";

export type AlignX = "left" | "center" | "right";
export type AlignY = "top" | "middle" | "bottom";

export type LayoutType = "stack" | "grid";
/** Where children sit across the stack. */
export type StackAlign = "start" | "center" | "end";
/** How children spread along the stack. */
export type Distribute =
  "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly";

export type Layout = {
  type: LayoutType;
  align: StackAlign;
  distribute: Distribute;
  columns: number;
  rows: number;
  paddingX: number;
  paddingY: number;
  gap: number;
  clip: boolean;
};

export type FillType = "solid" | "linear" | "radial" | "image";

/** A gradient colour stop; `offset` runs 0–1 along the gradient. */
export type GradientStop = { id: string; offset: number; color: Hsva };

export type Fill = {
  type: FillType;
  /** The solid colour. Ignored while `tokenId` links the fill to a token. */
  color: Hsva;
  tokenId: string | null;
  stops: GradientStop[];
  /** Linear gradients only, in degrees: 0 points up, 90 points right. */
  angle: number;
  image: { src: string; name: string } | null;
};

export type Transform = { rotate: number; scale: number; skewX: number; skewY: number };

export type EffectType = "drop-shadow" | "inner-shadow" | "layer-blur" | "background-blur";
export type Effect = { type: EffectType; x: number; y: number; blur: number; spread: number };

export type OverlayTrigger = "tap" | "hover" | "press";
export type OverlayPosition = "center" | "top" | "bottom" | "left" | "right";
export type Overlay = { trigger: OverlayTrigger; position: OverlayPosition; dim: boolean };

export type CursorType =
  "auto" | "pointer" | "text" | "grab" | "move" | "crosshair" | "zoom-in" | "not-allowed";

/** Settings the frame only has once they're added with their section's +. */
export type OptionalGroup = "transform" | "effect" | "overlay" | "cursor";

/** A child the frame lays out. */
export type Tile = { id: string; name: string; width: number; height: number; color: string };

/** The selected layer: everything the properties panel edits. */
export type Frame = {
  name: string;
  /** Position in the page, on the axes it isn't aligned on. */
  x: number;
  y: number;
  alignX: AlignX | null;
  alignY: AlignY | null;
  width: number;
  height: number;
  layout: Layout;
  fill: Fill;
  /** Percent, 0–100. */
  opacity: number;
  radius: number;
  transform: Transform;
  effect: Effect;
  overlay: Overlay;
  cursor: CursorType;
  enabled: Record<OptionalGroup, boolean>;
  children: Tile[];
};

/** The page the frame sits on, and aligns to. */
export type Page = { name: string; width: number; height: number };

/** A named colour shared across the document. */
export type ColorToken = { id: string; name: string; color: Hsva };
export type TokenGroup = { id: string; name: string; tokens: ColorToken[] };

/** The editable document. Undo and redo snapshot the whole value. */
export type Doc = { page: Page; frame: Frame; tokenGroups: TokenGroup[]; nextId: number };
