import {
  IDENTITY,
  multiply,
  rotation,
  scaling,
  skewing,
  type Box,
  type Matrix,
} from "@/lib/geometry";
import type { AlignX, AlignY, Frame, Page, Transform } from "./types";

function left(align: AlignX | null, x: number, room: number): number {
  switch (align) {
    case null:
      return x;
    case "left":
      return 0;
    case "center":
      return Math.round(room / 2);
    case "right":
      return room;
    default: {
      const unhandled: never = align;
      return unhandled;
    }
  }
}

function top(align: AlignY | null, y: number, room: number): number {
  switch (align) {
    case null:
      return y;
    case "top":
      return 0;
    case "middle":
      return Math.round(room / 2);
    case "bottom":
      return room;
    default: {
      const unhandled: never = align;
      return unhandled;
    }
  }
}

/** Where the frame sits on its page. An alignment wins over the frame's own x or y. */
export function frameBox(frame: Frame, page: Page): Box {
  return {
    x: left(frame.alignX, frame.x, page.width - frame.width),
    y: top(frame.alignY, frame.y, page.height - frame.height),
    width: frame.width,
    height: frame.height,
  };
}

export const transformCss = (t: Transform) =>
  `rotate(${t.rotate}deg) scale(${t.scale / 100}) skew(${t.skewX}deg, ${t.skewY}deg)`;

/** The frame's transform, about its centre, once it has one. Same order as `transformCss`. */
export function frameMatrix(frame: Frame): Matrix {
  if (!frame.enabled.transform) return IDENTITY;
  const { rotate, scale, skewX, skewY } = frame.transform;
  return multiply(multiply(rotation(rotate), scaling(scale / 100)), skewing(skewX, skewY));
}
