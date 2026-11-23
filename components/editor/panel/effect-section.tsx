"use client";

import { BlurIcon, SpreadIcon } from "@/components/icons";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { EFFECT_OPTIONS, type Effect } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Addable, Change } from "./types";

const MAX_OFFSET = 999;

/** Shadows take an offset, blur and spread; blurs only a radius. */
export function EffectSection({
  effect,
  onChange,
  ...addable
}: Addable & { effect: Effect; onChange: Change<Effect> }) {
  const shadow = effect.type === "drop-shadow" || effect.type === "inner-shadow";
  const blur = (
    <NumberField
      label="Blur"
      prefix={<BlurIcon />}
      value={effect.blur}
      min={0}
      max={MAX_OFFSET}
      onChange={(value, merge) => onChange({ blur: value }, merge)}
    />
  );

  return (
    <Section title="Effect" {...addable}>
      <Select
        label="Effect"
        value={effect.type}
        options={EFFECT_OPTIONS}
        onChange={(type) => onChange({ type })}
      />
      {shadow ? (
        <>
          <Pair>
            <NumberField
              label="Shadow X offset"
              prefix="X"
              value={effect.x}
              min={-MAX_OFFSET}
              max={MAX_OFFSET}
              onChange={(x, merge) => onChange({ x }, merge)}
            />
            <NumberField
              label="Shadow Y offset"
              prefix="Y"
              value={effect.y}
              min={-MAX_OFFSET}
              max={MAX_OFFSET}
              onChange={(y, merge) => onChange({ y }, merge)}
            />
          </Pair>
          <Pair>
            {blur}
            <NumberField
              label="Spread"
              prefix={<SpreadIcon />}
              value={effect.spread}
              min={-MAX_OFFSET}
              max={MAX_OFFSET}
              onChange={(spread, merge) => onChange({ spread }, merge)}
            />
          </Pair>
        </>
      ) : (
        <Pair>{blur}</Pair>
      )}
    </Section>
  );
}
