// Plane geometry for the canvas: boxes, 2D transforms, resizing and snapping. No React.

export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Box = Point & Size;

/** A linear map, as CSS writes it: `matrix(a, b, c, d, 0, 0)`. */
export type Matrix = { a: number; b: number; c: number; d: number };

export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function multiply(m: Matrix, n: Matrix): Matrix {
  return {
    a: m.a * n.a + m.c * n.b,
    b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d,
    d: m.b * n.c + m.d * n.d,
  };
}

export function rotation(degrees: number): Matrix {
  const cos = Math.cos(radians(degrees));
  const sin = Math.sin(radians(degrees));
  return { a: cos, b: sin, c: -sin, d: cos };
}

export const scaling = (factor: number): Matrix => ({ a: factor, b: 0, c: 0, d: factor });

export const skewing = (x: number, y: number): Matrix => ({
  a: 1,
  b: Math.tan(radians(y)),
  c: Math.tan(radians(x)),
  d: 1,
});

export const apply = (m: Matrix, p: Point): Point => ({
  x: m.a * p.x + m.c * p.y,
  y: m.b * p.x + m.d * p.y,
});

export function invert(m: Matrix): Matrix {
  const det = m.a * m.d - m.b * m.c || 1;
  return { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det };
}

/** The upright box around `box` once `m` turns it about its centre. */
export function bounds(box: Box, m: Matrix): Box {
  const corners = [
    { x: -1, y: -1 },
    { x: 1, y: -1 },
    { x: 1, y: 1 },
    { x: -1, y: 1 },
  ].map((c) => apply(m, { x: (c.x * box.width) / 2, y: (c.y * box.height) / 2 }));
  const xs = corners.map((p) => p.x);
  const ys = corners.map((p) => p.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return {
    x: box.x + box.width / 2 + left,
    y: box.y + box.height / 2 + top,
    width: Math.max(...xs) - left,
    height: Math.max(...ys) - top,
  };
}

export type Handle = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

/** The edges each handle pulls: -1 the left or top, 1 the right or bottom, 0 neither. */
export const HANDLE_SIDES: Record<Handle, Point> = {
  n: { x: 0, y: -1 },
  ne: { x: 1, y: -1 },
  e: { x: 1, y: 0 },
  se: { x: 1, y: 1 },
  s: { x: 0, y: 1 },
  sw: { x: -1, y: 1 },
  w: { x: -1, y: 0 },
  nw: { x: -1, y: -1 },
};

/**
 * `start` with `handle` dragged by `delta`. The opposite edge or corner stays where it is on
 * screen, even while `m` turns, scales or skews the box about its centre.
 */
export function resizeBox(
  start: Box,
  handle: Handle,
  delta: Point,
  m: Matrix,
  keepRatio = false,
): Box {
  const side = HANDLE_SIDES[handle];
  const local = apply(invert(m), delta);
  let width = side.x ? Math.max(1, Math.round(start.width + side.x * local.x)) : start.width;
  let height = side.y ? Math.max(1, Math.round(start.height + side.y * local.y)) : start.height;
  if (keepRatio && side.x && side.y) {
    const ratio = start.width / start.height;
    if (width / start.width > height / start.height)
      height = Math.max(1, Math.round(width / ratio));
    else width = Math.max(1, Math.round(height * ratio));
  }
  // The centre moves half the growth towards the dragged side, in the box's own axes.
  const shift = apply(m, {
    x: (side.x * (width - start.width)) / 2,
    y: (side.y * (height - start.height)) / 2,
  });
  return {
    x: Math.round(start.x + (start.width - width) / 2 + shift.x),
    y: Math.round(start.y + (start.height - height) / 2 + shift.y),
    width,
    height,
  };
}

/** Lines a dragged box snapped to, in its container's coordinates. */
export type Guides = { x: number | null; y: number | null };

function snapAxis(start: number, size: number, span: number, threshold: number) {
  let best = { start, line: null as number | null };
  let distance = threshold;
  for (const line of [0, span / 2, span]) {
    for (const offset of [0, size / 2, size]) {
      const d = Math.abs(start + offset - line);
      if (d <= distance) {
        distance = d;
        best = { start: Math.round(line - offset), line };
      }
    }
  }
  return best;
}

/** Pulls a box's edges or centre onto its container's when they come within `threshold`. */
export function snapToContainer(box: Box, container: Size, threshold: number) {
  const x = snapAxis(box.x, box.width, container.width, threshold);
  const y = snapAxis(box.y, box.height, container.height, threshold);
  return {
    box: { ...box, x: x.start, y: y.start },
    guides: { x: x.line, y: y.line } satisfies Guides,
  };
}
