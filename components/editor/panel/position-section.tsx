"use client";

import { useId, type ComponentType } from "react";
import { BarsXGlyph, BarsYGlyph, type BarsAlign, type GlyphProps } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { AlignX, AlignY, Frame } from "@/lib/frame";
import type { Change } from "./types";

type AlignOption<T extends string> = { value: T; label: string; bars: BarsAlign };

const X_OPTIONS: AlignOption<AlignX>[] = [
  { value: "left", label: "Align left", bars: "start" },
  { value: "center", label: "Align horizontal center", bars: "center" },
  { value: "right", label: "Align right", bars: "end" },
];

const Y_OPTIONS: AlignOption<AlignY>[] = [
  { value: "top", label: "Align top", bars: "start" },
  { value: "middle", label: "Align vertical center", bars: "center" },
  { value: "bottom", label: "Align bottom", bars: "end" },
];

/** Where the frame sits in its parent. Pressing the pressed button lets it go again. */
export function PositionSection({
  alignX,
  alignY,
  onChange,
}: {
  alignX: AlignX | null;
  alignY: AlignY | null;
  onChange: Change<Frame>;
}) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex h-[51px] items-center justify-between gap-3 px-4"
    >
      <h2 id={titleId} className="text-[13px] font-medium">
        Position
      </h2>
      <div className="flex gap-[10px]">
        <AlignGroup
          label="Horizontal alignment"
          value={alignX}
          options={X_OPTIONS}
          glyph={BarsXGlyph}
          onChange={(value) => onChange({ alignX: value })}
        />
        <AlignGroup
          label="Vertical alignment"
          value={alignY}
          options={Y_OPTIONS}
          glyph={BarsYGlyph}
          onChange={(value) => onChange({ alignY: value })}
        />
      </div>
    </section>
  );
}

function AlignGroup<T extends string>({
  label,
  value,
  options,
  glyph: Glyph,
  onChange,
}: {
  label: string;
  value: T | null;
  options: AlignOption<T>[];
  glyph: ComponentType<GlyphProps & { align: BarsAlign }>;
  onChange: (value: T | null) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex h-[30px] rounded-[7px] bg-field">
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(pressed ? null : option.value)}
            className={cn(
              "relative grid w-[26px] place-items-center rounded-[7px] transition-colors duration-150 focus-visible:outline-offset-0",
              pressed ? "text-fg" : "text-dim hover:text-soft",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute inset-[2px] rounded-[5px] bg-raised transition-opacity duration-150",
                pressed ? "opacity-100" : "opacity-0",
              )}
            />
            <Glyph align={option.bars} className="relative" />
          </button>
        );
      })}
    </div>
  );
}
