"use client";

import { useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { RotateIcon } from "@/components/icons";
import { NumberField } from "@/components/ui/number-field";
import { clamp, round, toCss } from "@/lib/color";
import { cn } from "@/lib/cn";
import { sortedStops, type Fill, type GradientStop } from "@/lib/frame";
import { startDrag } from "./drag";

const HANDLE = 15;
const RADIUS = HANDLE / 2;
const CHECKER = "repeating-conic-gradient(#b3b3b3 0 25%, #f5f5f5 0 50%) 0 0 / 6px 6px";

/** A bar position for `t` (0–1), kept inside the bar by the handle's radius. */
const along = (t: number) => `calc(${RADIUS}px + ${t} * (100% - ${HANDLE}px))`;

const focusStop = (id: string) =>
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>(`[data-stop-id="${CSS.escape(id)}"]`)?.focus(),
  );

/**
 * The gradient's stops along a bar. Drag a stop to move it, press the bar to add one,
 * and Delete removes the focused stop while more than two remain.
 */
export function GradientStops({
  fill,
  selectedId,
  onSelect,
  onMove,
  onAdd,
  onRemove,
  onAngleChange,
}: {
  fill: Fill;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, offset: number, merge?: string) => void;
  onAdd: (offset: number, merge?: string) => string;
  onRemove: (id: string) => void;
  onAngleChange: (angle: number, merge?: string) => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const stops = sortedStops(fill.stops);
  const canRemove = stops.length > 2;
  const preview = stops.map((s) => `${toCss(s.color)} ${along(s.offset)}`).join(", ");

  const onBarPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    let added: string | null = null;
    startDrag(e, "stop", (x, _y, rect, merge) => {
      const offset = clamp((x - RADIUS) / (rect.width - HANDLE), 0, 1);
      if (added) {
        onMove(added, offset, merge);
      } else {
        added = onAdd(offset, merge);
        focusStop(added);
      }
    });
  };

  const onStopPointerDown = (e: ReactPointerEvent<HTMLElement>, stop: GradientStop) => {
    e.stopPropagation();
    onSelect(stop.id);
    let startX: number | null = null;
    startDrag(
      e,
      "stop",
      (x, _y, rect, merge) => {
        if (startX === null) startX = x;
        else
          onMove(stop.id, clamp(stop.offset + (x - startX) / (rect.width - HANDLE), 0, 1), merge);
      },
      barRef.current,
    );
  };

  const onStopKeyDown = (e: KeyboardEvent<HTMLElement>, stop: GradientStop, index: number) => {
    if (e.key === "Delete" || e.key === "Backspace") {
      if (!canRemove) return;
      e.preventDefault();
      onRemove(stop.id);
      const neighbour = stops[index + 1] ?? stops[index - 1];
      onSelect(neighbour.id);
      focusStop(neighbour.id);
      return;
    }
    const by = e.shiftKey ? 0.1 : 0.01;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? stop.offset + by
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? stop.offset - by
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 1
              : null;
    if (next === null) return;
    e.preventDefault();
    onMove(stop.id, clamp(next, 0, 1), `stop:${stop.id}:keys`);
  };

  return (
    <div className="mt-[11px] flex items-center gap-2">
      <div
        ref={barRef}
        onPointerDown={onBarPointerDown}
        title="Press to add a stop"
        style={{ height: HANDLE }}
        className="relative flex-1 cursor-copy touch-none"
      >
        <div
          className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full"
          style={{ background: `linear-gradient(to right, ${preview}), ${CHECKER}` }}
        />
        {stops.map((stop, i) => {
          const selected = stop.id === selectedId;
          const percent = round(stop.offset * 100);
          return (
            <span
              key={stop.id}
              role="slider"
              tabIndex={0}
              data-stop-id={stop.id}
              aria-label={`Colour stop ${i + 1} of ${stops.length}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={`${percent}%`}
              title={canRemove ? "Drag to move, Delete to remove" : "Drag to move"}
              onPointerDown={(e) => onStopPointerDown(e, stop)}
              onFocus={() => onSelect(stop.id)}
              onKeyDown={(e) => onStopKeyDown(e, stop, i)}
              style={{
                left: along(stop.offset),
                width: HANDLE,
                height: HANDLE,
                background: `linear-gradient(${toCss(stop.color)}, ${toCss(stop.color)}), ${CHECKER}`,
              }}
              className={cn(
                "absolute top-0 -translate-x-1/2 cursor-grab touch-none rounded-full border-[2.5px] border-white transition-shadow duration-150 active:cursor-grabbing",
                selected
                  ? "z-10 shadow-[0_0_0_1.5px_var(--color-accent),0_1px_3px_rgb(0_0_0/0.35)]"
                  : "shadow-[0_0_0_0.5px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.35)]",
              )}
            />
          );
        })}
      </div>
      {fill.type === "linear" && (
        <NumberField
          label="Angle"
          prefix={<RotateIcon />}
          suffix="°"
          value={fill.angle}
          min={0}
          max={360}
          wrap
          size="sm"
          onChange={onAngleChange}
          className="w-[70px] shrink-0"
        />
      )}
    </div>
  );
}
