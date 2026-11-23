"use client";

import { RotateIcon, ScaleIcon, SkewIcon } from "@/components/icons";
import { NumberField } from "@/components/ui/number-field";
import type { Transform } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Addable, Change } from "./types";

export function TransformsSection({
  transform,
  onChange,
  ...addable
}: Addable & {
  transform: Transform;
  onChange: Change<Transform>;
}) {
  return (
    <Section title="Transforms" {...addable}>
      <Pair>
        <NumberField
          label="Rotation"
          prefix={<RotateIcon />}
          suffix="°"
          value={transform.rotate}
          min={-360}
          max={360}
          onChange={(rotate, merge) => onChange({ rotate }, merge)}
        />
        <NumberField
          label="Scale"
          prefix={<ScaleIcon />}
          suffix="%"
          value={transform.scale}
          min={1}
          max={1000}
          onChange={(scale, merge) => onChange({ scale }, merge)}
        />
      </Pair>
      <Pair>
        <NumberField
          label="Skew X"
          prefix={<SkewIcon />}
          suffix="°"
          value={transform.skewX}
          min={-89}
          max={89}
          onChange={(skewX, merge) => onChange({ skewX }, merge)}
        />
        <NumberField
          label="Skew Y"
          prefix={<SkewIcon className="rotate-90" />}
          suffix="°"
          value={transform.skewY}
          min={-89}
          max={89}
          onChange={(skewY, merge) => onChange({ skewY }, merge)}
        />
      </Pair>
    </Section>
  );
}
