"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import type { FrameEditor } from "@/components/editor/use-frame-editor";
import { zoomAt } from "@/lib/camera";
import { cn } from "@/lib/cn";
import { frameBox, frameMatrix, solidColor, transformCss, type Page } from "@/lib/frame";
import {
  bounds,
  resizeBox,
  snapToContainer,
  type Guides,
  type Handle,
  type Point,
} from "@/lib/geometry";
import { FrameView } from "./frame-view";
import { PrototypeOverlay } from "./prototype-overlay";
import { HANDLE_CURSORS, SelectionBox } from "./selection-box";
import { trackPointer } from "./track-pointer";
import type { CameraControls } from "./use-camera";

/** Screen pixels a dragged frame comes within before it snaps. */
const SNAP = 6;
/** Screen pixels a press travels before it becomes a drag. */
const DRAG_START = 3;
/** Wheel zoom per pixel of scroll, capped so one mouse notch is about 25%. */
const WHEEL_ZOOM = 0.006;
const WHEEL_ZOOM_CAP = 40;

/** Whether keys pressed here belong to the canvas: it, or nothing, has focus. */
export const isCanvasFocus = (target: EventTarget | null) =>
  target === document.body ||
  (target instanceof Element && target.closest("[data-canvas]") !== null);

/**
 * The page and the frame on it. Drag the frame to move it, its edges and corners to resize
 * it; drag empty space, scroll, or hold Space to pan; pinch or Ctrl-scroll to zoom. In the
 * preview, the frame opens its overlay and shows its cursor instead.
 */
export function Canvas({
  editor,
  view,
  selected,
  onSelect,
  preview,
}: {
  editor: FrameEditor;
  view: CameraControls;
  selected: boolean;
  onSelect: (selected: boolean) => void;
  preview: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [guides, setGuides] = useState<Guides | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const { camera, change: changeCamera } = view;
  const { doc, frame } = editor;
  const { page } = doc;
  const { overlay } = frame;
  const box = frameBox(frame, page);
  const matrix = frameMatrix(frame);
  const zoom = camera?.zoom ?? 1;
  const trigger = frame.enabled.overlay ? overlay.trigger : null;

  if (!preview && overlayOpen) setOverlayOpen(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit =
        e.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? el.clientHeight
            : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      if (e.ctrlKey || e.metaKey) {
        const step = Math.max(-WHEEL_ZOOM_CAP, Math.min(WHEEL_ZOOM_CAP, dy));
        const at = { x: e.clientX, y: e.clientY };
        changeCamera((c) => zoomAt(c, at, c.zoom * Math.exp(-step * WHEEL_ZOOM)));
      } else {
        // Shift turns a mouse wheel sideways.
        const [x, y] = e.shiftKey && !dx ? [dy, 0] : [dx, dy];
        changeCamera((c) => ({ ...c, x: c.x - x, y: c.y - y }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [changeCamera]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || !isCanvasFocus(e.target)) return;
      e.preventDefault();
      setSpaceHeld(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceHeld(false);
    };
    const onBlur = () => setSpaceHeld(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  // Escape closes an open overlay before it can leave the preview.
  useEffect(() => {
    if (!overlayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOverlayOpen(false);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [overlayOpen]);

  const focusCanvas = () => ref.current?.focus({ preventScroll: true });

  const onCanvasPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!camera || e.button > 1) return;
    focusCanvas();
    const start = camera;
    const deselects = e.button === 0 && !spaceHeld && !preview;
    trackPointer(e, "pan", {
      threshold: DRAG_START,
      cursor: "grabbing",
      onMove: (dx, dy) => changeCamera(() => ({ ...start, x: start.x + dx, y: start.y + dy })),
      onEnd: (moved) => {
        if (!moved && deselects) onSelect(false);
      },
    });
  };

  const openWhilePressed = () => {
    setOverlayOpen(true);
    const release = () => {
      setOverlayOpen(false);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
  };

  const onFramePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Middle presses and Space pan instead, so they go on to the canvas.
    if (e.button !== 0 || spaceHeld) return;
    e.stopPropagation();
    focusCanvas();
    if (preview) {
      if (trigger === "press") openWhilePressed();
      return;
    }
    onSelect(true);
    const start = box;
    trackPointer(e, "move", {
      threshold: DRAG_START,
      onMove: (dx, dy, merge, ev) => {
        const moved = {
          ...start,
          x: Math.round(start.x + dx / zoom),
          y: Math.round(start.y + dy / zoom),
        };
        // Ctrl or ⌘ held lets the frame go anywhere.
        const snapped = ev.ctrlKey || ev.metaKey ? null : snapToContainer(moved, page, SNAP / zoom);
        setGuides(snapped?.guides ?? null);
        editor.place(snapped?.box ?? moved, merge);
      },
      onEnd: () => setGuides(null),
    });
  };

  const onResizeStart = (handle: Handle, e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    focusCanvas();
    const start = box;
    trackPointer(e, "resize", {
      cursor: HANDLE_CURSORS[handle],
      onMove: (dx, dy, merge, ev) =>
        editor.place(
          resizeBox(start, handle, { x: dx / zoom, y: dy / zoom }, matrix, ev.shiftKey),
          merge,
        ),
    });
  };

  const onFrameKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    setOverlayOpen(true);
  };

  const outer = bounds(box, matrix);
  const showSelection = !preview && (selected || hovered);
  const tappable = preview && trigger === "tap";

  return (
    <div
      ref={ref}
      data-canvas
      tabIndex={0}
      role="region"
      aria-label="Canvas"
      onPointerDown={onCanvasPointerDown}
      onMouseDown={(e) => {
        // No autoscroll from the middle button; it pans.
        if (e.button === 1) e.preventDefault();
      }}
      className={cn(
        "fixed inset-0 touch-none overflow-hidden bg-hatch outline-none select-none",
        spaceHeld && "cursor-grab",
      )}
    >
      {camera && (
        <div
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) view.settle();
          }}
          className={cn(
            "absolute top-0 left-0 origin-top-left animate-fade-in",
            view.gliding &&
              "transition-transform duration-500 ease-out motion-reduce:transition-none",
          )}
          style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${zoom})` }}
        >
          <div className="relative" style={{ width: page.width, height: page.height }}>
            <PageLabel page={page} zoom={zoom} />
            <div className="absolute inset-0 overflow-hidden bg-artboard">
              <FrameView
                frame={frame}
                solid={solidColor(doc)}
                box={box}
                onPointerDown={onFramePointerDown}
                onPointerEnter={() => {
                  if (!preview) setHovered(true);
                  else if (trigger === "hover") setOverlayOpen(true);
                }}
                onPointerLeave={() => {
                  if (!preview) setHovered(false);
                  else if (trigger === "hover") setOverlayOpen(false);
                }}
                onClick={tappable ? () => setOverlayOpen(true) : undefined}
                onKeyDown={tappable ? onFrameKeyDown : undefined}
                role={tappable ? "button" : undefined}
                tabIndex={tappable ? 0 : undefined}
                aria-label={tappable ? `${frame.name}: open overlay` : undefined}
                style={
                  preview ? { cursor: frame.enabled.cursor ? frame.cursor : "default" } : undefined
                }
              />
              {preview && trigger && (
                <PrototypeOverlay
                  overlay={overlay}
                  open={overlayOpen}
                  onClose={() => setOverlayOpen(false)}
                />
              )}
            </div>
            {guides && <GuideLines guides={guides} page={page} zoom={zoom} />}
            {showSelection && (
              <>
                <SelectionBox
                  box={box}
                  transform={frame.enabled.transform ? transformCss(frame.transform) : undefined}
                  zoom={zoom}
                  resizable={selected}
                  onResizeStart={onResizeStart}
                />
                <Tag at={{ x: outer.x, y: outer.y }} zoom={zoom} side="above">
                  <span
                    className={cn(
                      "text-[11.5px] font-medium",
                      selected ? "text-selection" : "text-soft",
                    )}
                  >
                    {frame.name}
                  </span>
                </Tag>
              </>
            )}
            {!preview && selected && (
              <Tag
                at={{ x: outer.x + outer.width / 2, y: outer.y + outer.height }}
                zoom={zoom}
                side="below"
              >
                <span className="rounded-[4px] bg-accent px-[5px] py-[2px] text-[11px] font-medium text-white tabular-nums">
                  {box.width} × {box.height}
                </span>
              </Tag>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** The page's name and size above it, kept at screen size. */
function PageLabel({ page, zoom }: { page: Page; zoom: number }) {
  return (
    <div
      className="pointer-events-none absolute bottom-full left-0 flex origin-bottom-left items-center justify-between gap-3 pb-[7px] text-[11.5px] whitespace-nowrap"
      style={{ width: page.width * zoom, transform: `scale(${1 / zoom})` }}
    >
      <span className="font-medium text-soft">{page.name}</span>
      <span className="text-muted tabular-nums">
        {page.width} × {page.height}
      </span>
    </div>
  );
}

/** A label pinned to a page point, above it from the left or centred below, at screen size. */
function Tag({
  at,
  zoom,
  side,
  children,
}: {
  at: Point;
  zoom: number;
  side: "above" | "below";
  children: ReactNode;
}) {
  return (
    <div className="pointer-events-none absolute" style={{ left: at.x, top: at.y }}>
      <div
        className={cn(
          "absolute left-0 whitespace-nowrap",
          side === "above"
            ? "bottom-0 origin-bottom-left pb-[5px]"
            : "top-0 origin-top-left pt-[8px]",
        )}
        style={{
          transform:
            side === "above" ? `scale(${1 / zoom})` : `scale(${1 / zoom}) translateX(-50%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** The page's edges or centre lines a dragged frame has snapped to. */
function GuideLines({ guides, page, zoom }: { guides: Guides; page: Page; zoom: number }) {
  const width = 1 / zoom;
  return (
    <>
      {guides.x !== null && (
        <div
          className="pointer-events-none absolute top-0 bg-guide"
          style={{ left: guides.x - width / 2, width, height: page.height }}
        />
      )}
      {guides.y !== null && (
        <div
          className="pointer-events-none absolute left-0 bg-guide"
          style={{ top: guides.y - width / 2, height: width, width: page.width }}
        />
      )}
    </>
  );
}
