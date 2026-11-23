import type { PointerEvent as ReactPointerEvent } from "react";

/** Each drag is its own undo step, however many colours it passes through. */
let drags = 0;

/**
 * Follows a press until release. `onMove` gets the pointer's position inside `frame` (the
 * pressed element unless given), the first press included, and a merge key for the drag.
 */
export function startDrag(
  e: ReactPointerEvent<HTMLElement>,
  name: string,
  onMove: (x: number, y: number, rect: DOMRect, merge: string) => void,
  frame?: HTMLElement | null,
) {
  if (e.button !== 0) return;
  // No text selection while dragging; focus is moved by hand so the keys work afterwards.
  e.preventDefault();
  const el = e.currentTarget;
  el.focus({ preventScroll: true });
  el.setPointerCapture(e.pointerId);
  const rect = (frame ?? el).getBoundingClientRect();
  const merge = `${name}:${++drags}`;
  const move = (p: { clientX: number; clientY: number }) =>
    onMove(p.clientX - rect.left, p.clientY - rect.top, rect, merge);

  const onPointerMove = (ev: PointerEvent) => move(ev);
  const onEnd = () => {
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerup", onEnd);
    el.removeEventListener("pointercancel", onEnd);
  };
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onEnd);
  el.addEventListener("pointercancel", onEnd);
  move(e);
}
