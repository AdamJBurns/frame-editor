"use client";

import { NumberField } from "@/components/ui/number-field";
import type { Frame } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Change } from "./types";

const MAX_SIZE = 10000;

export function SizeSection({
  width,
  height,
  onChange,
}: {
  width: number;
  height: number;
  onChange: Change<Frame>;
}) {
  return (
    <Section title="Size">
      <Pair>
        <NumberField
          label="Width"
          prefix="W"
          value={width}
          min={1}
          max={MAX_SIZE}
          onChange={(value, merge) => onChange({ width: value }, merge)}
        />
        <NumberField
          label="Height"
          prefix="H"
          value={height}
          min={1}
          max={MAX_SIZE}
          onChange={(value, merge) => onChange({ height: value }, merge)}
        />
      </Pair>
    </Section>
  );
}
