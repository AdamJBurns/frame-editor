"use client";

import type { Ref } from "react";
import { LinkedGlyph, OpacityIcon, RadiusIcon } from "@/components/icons";
import { NumberField } from "@/components/ui/number-field";
import { Swatch } from "@/components/ui/swatch";
import { cn } from "@/lib/cn";
import type { Frame } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Change } from "./types";

export type FillRowProps = {
  /** CSS background for the swatch. */
  swatch: string;
  /** The token's name, the hex code, or the kind of fill. */
  label: string;
  /** Set while the fill is linked to a token: offers to detach it. */
  tokenName: string | null;
  open: boolean;
  popoverId: string;
  onToggle: () => void;
  onDetach: () => void;
  rowRef: Ref<HTMLDivElement>;
  buttonRef: Ref<HTMLButtonElement>;
};

export function StylesSection({
  fill,
  opacity,
  radius,
  onChange,
}: {
  fill: FillRowProps;
  opacity: number;
  radius: number;
  onChange: Change<Frame>;
}) {
  return (
    <Section title="Styles">
      <FillRow {...fill} />
      <Pair>
        <NumberField
          label="Opacity"
          prefix={<OpacityIcon />}
          suffix="%"
          value={opacity}
          min={0}
          max={100}
          onChange={(value, merge) => onChange({ opacity: value }, merge)}
        />
        <NumberField
          label="Corner radius"
          prefix={<RadiusIcon />}
          value={radius}
          min={0}
          max={999}
          onChange={(value, merge) => onChange({ radius: value }, merge)}
        />
      </Pair>
    </Section>
  );
}

/** The frame's fill. Opens the fill popover; while linked to a token it can be detached. */
function FillRow({
  swatch,
  label,
  tokenName,
  open,
  popoverId,
  onToggle,
  onDetach,
  rowRef,
  buttonRef,
}: FillRowProps) {
  return (
    <div
      ref={rowRef}
      className={cn(
        "flex h-[30px] items-center rounded-[7px] border transition-colors duration-150",
        open ? "border-outline bg-raised" : "border-transparent bg-field hover:bg-field-hover",
      )}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={onToggle}
        aria-label={`Fill: ${label}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        className="flex h-full min-w-0 flex-1 items-center gap-[9px] rounded-[6px] pl-[5px] text-left focus-visible:outline-offset-1"
      >
        <Swatch background={swatch} className="size-[18px] rounded-[4px]" />
        <span className="truncate">{label}</span>
      </button>
      {tokenName && (
        <button
          type="button"
          onClick={onDetach}
          aria-label={`Detach fill from ${tokenName}`}
          title="Detach from token"
          className="mr-[2px] grid size-6 shrink-0 place-items-center rounded-[5px] text-muted transition-colors duration-150 hover:text-fg"
        >
          <LinkedGlyph />
        </button>
      )}
    </div>
  );
}
