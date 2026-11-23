import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { HANDLE_SIDES, type Box, type Handle } from "@/lib/geometry";

export const HANDLE_CURSORS: Record<Handle, string> = {
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  nw: "nwse-resize",
  se: "nwse-resize",
};

const EDGES = ["n", "e", "s", "w"] satisfies Handle[];
const CORNERS = ["nw", "ne", "se", "sw"] satisfies Handle[];

/** Screen pixels: the corner squares, and the band along each edge that grabs it. */
const CORNER = 8;
const EDGE_BAND = 8;

const along = (side: number) => (side < 0 ? 0 : "100%");

function edgeStyle(handle: Handle, px: number): CSSProperties {
  const side = HANDLE_SIDES[handle];
  return side.x
    ? { top: 0, bottom: 0, left: along(side.x), width: EDGE_BAND * px, translate: "-50% 0" }
    : { left: 0, right: 0, top: along(side.y), height: EDGE_BAND * px, translate: "0 -50%" };
}

function cornerStyle(handle: Handle, px: number): CSSProperties {
  const side = HANDLE_SIDES[handle];
  return {
    left: along(side.x),
    top: along(side.y),
    width: CORNER * px,
    height: CORNER * px,
    translate: "-50% -50%",
    border: `${px}px solid var(--color-selection)`,
    borderRadius: 1.5 * px,
  };
}

/**
 * The selection's outline, turned with the frame, and its resize handles. Sizes are divided
 * by the zoom so they stay the same on screen.
 */
export function SelectionBox({
  box,
  transform,
  zoom,
  resizable,
  onResizeStart,
}: {
  box: Box;
  transform?: string;
  zoom: number;
  resizable: boolean;
  onResizeStart: (handle: Handle, e: ReactPointerEvent<HTMLElement>) => void;
}) {
  const px = 1 / zoom;
  return (
    <div
      className="pointer-events-none absolute"
      style={{ left: box.x, top: box.y, width: box.width, height: box.height, transform }}
    >
      <div
        className="absolute inset-0"
        style={{ outline: `${1.5 * px}px solid var(--color-selection)` }}
      />
      {resizable &&
        [...EDGES, ...CORNERS].map((handle) => (
          <span
            key={handle}
            onPointerDown={(e) => onResizeStart(handle, e)}
            className="pointer-events-auto absolute touch-none data-corner:bg-white"
            data-corner={handle.length === 2 || undefined}
            style={{
              ...(handle.length === 2 ? cornerStyle(handle, px) : edgeStyle(handle, px)),
              cursor: HANDLE_CURSORS[handle],
            }}
          />
        ))}
    </div>
  );
}
