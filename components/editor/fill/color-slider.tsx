"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { clamp, hueToCss, round, toCss, type Hsva } from "@/lib/color";
import { startDrag } from "./drag";

const HANDLE = 15;
const RADIUS = HANDLE / 2;
const CHECKER = "repeating-conic-gradient(#b3b3b3 0 25%, #f5f5f5 0 50%) 0 0 / 6px 6px";

/** A track position for `t` (0–1), kept inside the track by the handle's radius. */
const along = (t: number) => `calc(${RADIUS}px + ${t} * (100% - ${HANDLE}px))`;

const HUE_TRACK = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
  .map((h) => `${hueToCss(h)} ${along(h / 360)}`)
  .join(", ")})`;

type ColorProps = { color: Hsva; onChange: (color: Hsva, merge?: string) => void };

export function HueSlider({ color, onChange }: ColorProps) {
  return (
    <Slider
      label="Hue"
      name="hue"
      value={color.h}
      max={360}
      valueText={`${round(color.h)}°`}
      onChange={(h, merge) => onChange({ ...color, h }, merge)}
      track={{ background: HUE_TRACK }}
      handle={{ background: hueToCss(color.h) }}
    />
  );
}

export function AlphaSlider({ color, onChange }: ColorProps) {
  const solid = toCss({ ...color, a: 1 });
  const current = toCss(color);
  return (
    <Slider
      label="Alpha"
      name="alpha"
      value={color.a * 100}
      max={100}
      valueText={`${round(color.a * 100)}%`}
      onChange={(a, merge) => onChange({ ...color, a: round(a / 100, 3) }, merge)}
      track={{
        background: `linear-gradient(to right, transparent ${along(0)}, ${solid} ${along(1)}), ${CHECKER}`,
      }}
      handle={{ background: `linear-gradient(${current}, ${current}), ${CHECKER}` }}
    />
  );
}

function Slider({
  label,
  name,
  value,
  max,
  valueText,
  onChange,
  track,
  handle,
}: {
  label: string;
  name: string;
  value: number;
  max: number;
  valueText: string;
  onChange: (value: number, merge?: string) => void;
  track: CSSProperties;
  handle: CSSProperties;
}) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? value + step
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? value - step
          : e.key === "PageUp"
            ? value + 10
            : e.key === "PageDown"
              ? value - 10
              : e.key === "Home"
                ? 0
                : e.key === "End"
                  ? max
                  : null;
    if (next === null) return;
    e.preventDefault();
    onChange(clamp(next, 0, max), `${name}:keys`);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={round(value)}
      aria-valuetext={valueText}
      onPointerDown={(e) =>
        startDrag(e, name, (x, _y, rect, merge) =>
          onChange(clamp((x - RADIUS) / (rect.width - HANDLE), 0, 1) * max, merge),
        )
      }
      onKeyDown={onKeyDown}
      style={{ height: HANDLE }}
      className="relative touch-none rounded-full focus-visible:outline-offset-1"
    >
      <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full" style={track} />
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-full border-[2.5px] border-white shadow-[0_1px_3px_rgb(0_0_0/0.35)]"
        style={{ ...handle, left: along(value / max), width: HANDLE, height: HANDLE }}
      />
    </div>
  );
}
