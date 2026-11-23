import type { PointerEvent as ReactPointerEvent } from "react";

/** Each gesture is its own undo step, however many changes it makes. */
let gestures = 0;

type Tracking = {
  /** Travel from the press, in screen pixels, and the gesture's merge key. */
  onMove: (dx: number, dy: number, merge: string, e: PointerEvent) => void;
  /** `moved` is false for a press that never passed the threshold: a click. */
  onEnd?: (moved: boolean) => void;
  /** Screen pixels the pointer must travel before the gesture starts. */
  threshold?: number;
  /** Shown everywhere while the gesture runs. */
  cursor?: string;
};

/** Follows a press on the pressed element until it's released. */
export function trackPointer(
  e: ReactPointerEvent<HTMLElement>,
  name: string,
  { onMove, onEnd, threshold = 0, cursor }: Tracking,
) {
  const el = e.currentTarget;
  el.setPointerCapture(e.pointerId);
  const { clientX: startX, clientY: startY } = e;
  const merge = `${name}:${++gestures}`;
  const root = document.documentElement;
  let moved = false;

  const onPointerMove = (ev: PointerEvent) => {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    if (!moved) {
      if (Math.hypot(dx, dy) < threshold) return;
      moved = true;
      if (cursor) {
        root.style.setProperty("--drag-cursor", cursor);
        root.classList.add("is-dragging");
      }
    }
    onMove(dx, dy, merge, ev);
  };
  const onUp = () => {
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    root.classList.remove("is-dragging");
    onEnd?.(moved);
  };
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
}
