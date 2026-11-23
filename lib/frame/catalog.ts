import type {
  CursorType,
  Distribute,
  EffectType,
  FillType,
  OverlayPosition,
  OverlayTrigger,
  StackAlign,
} from "./types";

export type Option<T extends string> = { value: T; label: string };

export const ALIGN_OPTIONS: Option<StackAlign>[] = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
];

export const DISTRIBUTE_OPTIONS: Option<Distribute>[] = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
  { value: "space-between", label: "Space between" },
  { value: "space-around", label: "Space around" },
  { value: "space-evenly", label: "Space evenly" },
];

export const FILL_TYPE_LABELS: Record<FillType, string> = {
  solid: "Solid",
  linear: "Linear gradient",
  radial: "Radial gradient",
  image: "Image",
};

export const EFFECT_OPTIONS: Option<EffectType>[] = [
  { value: "drop-shadow", label: "Drop shadow" },
  { value: "inner-shadow", label: "Inner shadow" },
  { value: "layer-blur", label: "Layer blur" },
  { value: "background-blur", label: "Background blur" },
];

export const OVERLAY_TRIGGER_OPTIONS: Option<OverlayTrigger>[] = [
  { value: "tap", label: "On tap" },
  { value: "hover", label: "On hover" },
  { value: "press", label: "While pressed" },
];

export const OVERLAY_POSITION_OPTIONS: Option<OverlayPosition>[] = [
  { value: "center", label: "Center" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

export const CURSOR_OPTIONS: Option<CursorType>[] = [
  { value: "auto", label: "Auto" },
  { value: "pointer", label: "Pointer" },
  { value: "text", label: "Text" },
  { value: "grab", label: "Grab" },
  { value: "move", label: "Move" },
  { value: "crosshair", label: "Crosshair" },
  { value: "zoom-in", label: "Zoom in" },
  { value: "not-allowed", label: "Not allowed" },
];

export const labelOf = <T extends string>(options: Option<T>[], value: T) =>
  options.find((o) => o.value === value)?.label ?? value;
