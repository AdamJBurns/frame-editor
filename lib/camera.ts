import type { Point, Size } from "./geometry";

/** Where the page's origin sits on screen, and how many screen pixels a page pixel takes. */
export type Camera = Point & { zoom: number };

/** How much of the screen panels cover on each side. */
export type Insets = { top: number; right: number; bottom: number; left: number };

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;
const PRESETS = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8];

export const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/** The middle of the screen the panels leave free. */
export const centerOf = (screen: Size, insets: Insets): Point => ({
  x: insets.left + (screen.width - insets.left - insets.right) / 2,
  y: insets.top + (screen.height - insets.top - insets.bottom) / 2,
});

/** Shows all of `content` in the free part of the screen, at no more than 100%. */
export function fitCamera(content: Size, screen: Size, insets: Insets, margin = 48): Camera {
  const width = screen.width - insets.left - insets.right;
  const height = screen.height - insets.top - insets.bottom;
  const zoom = clampZoom(
    Math.min((width - margin * 2) / content.width, (height - margin * 2) / content.height, 1),
  );
  return {
    zoom,
    x: Math.round(insets.left + (width - content.width * zoom) / 2),
    y: Math.round(insets.top + (height - content.height * zoom) / 2),
  };
}

/** Zooms to `zoom` around `point`, which stays over the same spot on the page. */
export function zoomAt(camera: Camera, point: Point, zoom: number): Camera {
  const next = clampZoom(zoom);
  const k = next / camera.zoom;
  return {
    zoom: next,
    x: point.x - (point.x - camera.x) * k,
    y: point.y - (point.y - camera.y) * k,
  };
}

/** The next preset zoom level in or out. */
export function stepZoom(zoom: number, direction: 1 | -1): number {
  const next =
    direction > 0 ? PRESETS.find((p) => p > zoom + 1e-3) : PRESETS.findLast((p) => p < zoom - 1e-3);
  return next ?? (direction > 0 ? MAX_ZOOM : MIN_ZOOM);
}
