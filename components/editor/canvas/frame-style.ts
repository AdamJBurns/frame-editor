import type { CSSProperties } from "react";
import type { Hsva } from "@/lib/color";
import { fillCss, transformCss, type Effect, type Frame, type Layout } from "@/lib/frame";

const SHADOW = "rgb(0 0 0 / 0.5)";

function layoutStyle(layout: Layout): CSSProperties {
  const spacing = { gap: layout.gap, padding: `${layout.paddingY}px ${layout.paddingX}px` };
  switch (layout.type) {
    case "stack":
      return {
        ...spacing,
        display: "flex",
        flexDirection: "column",
        alignItems: layout.align,
        justifyContent: layout.distribute,
      };
    case "grid":
      return {
        ...spacing,
        display: "grid",
        gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
        placeItems: layout.align,
      };
    default: {
      const unhandled: never = layout.type;
      return unhandled;
    }
  }
}

function effectStyle({ type, x, y, blur, spread }: Effect): CSSProperties {
  switch (type) {
    case "drop-shadow":
      return { boxShadow: `${x}px ${y}px ${blur}px ${spread}px ${SHADOW}` };
    case "inner-shadow":
      return { boxShadow: `inset ${x}px ${y}px ${blur}px ${spread}px ${SHADOW}` };
    case "layer-blur":
      return { filter: `blur(${blur}px)` };
    case "background-blur":
      return { backdropFilter: `blur(${blur}px)` };
    default: {
      const unhandled: never = type;
      return unhandled;
    }
  }
}

/** The frame as CSS. Optional groups only apply once they've been added. */
export function frameStyle(frame: Frame, solid: Hsva): CSSProperties {
  const { enabled } = frame;
  return {
    ...layoutStyle(frame.layout),
    ...(enabled.effect ? effectStyle(frame.effect) : null),
    background: fillCss(frame.fill, solid),
    opacity: frame.opacity / 100,
    borderRadius: frame.radius,
    overflow: frame.layout.clip ? "hidden" : "visible",
    transform: enabled.transform ? transformCss(frame.transform) : undefined,
  };
}
