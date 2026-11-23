"use client";

import type { KeyboardEvent } from "react";
import { clamp, hueToCss, round, toCss, type Hsva } from "@/lib/color";
import { cn } from "@/lib/cn";
import { startDrag } from "./drag";

/** Handle centres stay this far inside the edges, so the handle never overhangs. */
const INSET = 5;

/** Saturation runs left to right, brightness bottom to top, for the current hue. */
export function ColorArea({
  color,
  onChange,
  className,
}: {
  color: Hsva;
  onChange: (color: Hsva, merge?: string) => void;
  className?: string;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = e.shiftKey ? 0.1 : 0.01;
    let { s, v } = color;
    switch (e.key) {
      case "ArrowLeft":
        s -= by;
        break;
      case "ArrowRight":
        s += by;
        break;
      case "ArrowUp":
        v += by;
        break;
      case "ArrowDown":
        v -= by;
        break;
      default:
        return;
    }
    e.preventDefault();
    onChange({ ...color, s: clamp(s, 0, 1), v: clamp(v, 0, 1) }, "area:keys");
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={round(color.s * 100)}
      aria-valuetext={`Saturation ${round(color.s * 100)}%, brightness ${round(color.v * 100)}%`}
      onPointerDown={(e) =>
        startDrag(e, "area", (x, y, rect, merge) =>
          onChange(
            {
              ...color,
              s: clamp((x - INSET) / (rect.width - INSET * 2), 0, 1),
              v: clamp(1 - (y - INSET) / (rect.height - INSET * 2), 0, 1),
            },
            merge,
          ),
        )
      }
      onKeyDown={onKeyDown}
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueToCss(color.h)})`,
      }}
      className={cn(
        "relative h-[141px] touch-none rounded-[6px] focus-visible:outline-offset-1",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute size-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow-[0_1px_3px_rgb(0_0_0/0.35)]"
        style={{
          left: `calc(${INSET}px + ${color.s} * (100% - ${INSET * 2}px))`,
          top: `calc(${INSET}px + ${1 - color.v} * (100% - ${INSET * 2}px))`,
          background: toCss({ ...color, a: 1 }),
        }}
      />
    </div>
  );
}
