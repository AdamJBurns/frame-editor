"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { OVERLAY_POSITION_OPTIONS, OVERLAY_TRIGGER_OPTIONS, type Overlay } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Addable, Change } from "./types";

/** An overlay the frame opens in a prototype: what opens it and where it appears. */
export function OverlaysSection({
  overlay,
  onChange,
  ...addable
}: Addable & {
  overlay: Overlay;
  onChange: Change<Overlay>;
}) {
  return (
    <Section title="Overlays" {...addable}>
      <Pair>
        <Select
          label="Open overlay"
          value={overlay.trigger}
          options={OVERLAY_TRIGGER_OPTIONS}
          onChange={(trigger) => onChange({ trigger })}
        />
        <Select
          label="Overlay position"
          value={overlay.position}
          options={OVERLAY_POSITION_OPTIONS}
          onChange={(position) => onChange({ position })}
        />
      </Pair>
      <Checkbox
        label="Dim background"
        checked={overlay.dim}
        onChange={(dim) => onChange({ dim })}
        className="pl-[9px]"
      />
    </Section>
  );
}
