"use client";

import {
  BarsXGlyph,
  ColumnsIcon,
  GapGlyph,
  GridGlyph,
  PaddingXGlyph,
  PaddingYGlyph,
  RowsIcon,
  StackGlyph,
} from "@/components/icons";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { Segmented, type SegmentOption } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import {
  ALIGN_OPTIONS,
  DISTRIBUTE_OPTIONS,
  type Layout,
  type LayoutType,
  type StackAlign,
} from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Change } from "./types";

const TYPE_OPTIONS: SegmentOption<LayoutType>[] = [
  { value: "stack", label: "Stack", icon: <StackGlyph /> },
  { value: "grid", label: "Grid", icon: <GridGlyph /> },
];

const STACK_ALIGN_OPTIONS: SegmentOption<StackAlign>[] = ALIGN_OPTIONS.map((option) => ({
  ...option,
  icon: <BarsXGlyph align={option.value} size={12} />,
}));

const MAX_SPACING = 999;

/**
 * How the frame lays out its children. A stack aligns and distributes them; a grid takes
 * columns and rows in the same place, so switching doesn't move the controls below.
 */
export function LayoutSection({ layout, onChange }: { layout: Layout; onChange: Change<Layout> }) {
  return (
    <Section title="Layout">
      <Segmented
        label="Layout type"
        value={layout.type}
        options={TYPE_OPTIONS}
        onChange={(type) => onChange({ type })}
      />
      {layout.type === "stack" ? (
        <>
          <Segmented
            label="Align items"
            value={layout.align}
            options={STACK_ALIGN_OPTIONS}
            onChange={(align) => onChange({ align })}
          />
          <Select
            label="Distribute"
            value={layout.distribute}
            options={DISTRIBUTE_OPTIONS}
            onChange={(distribute) => onChange({ distribute })}
          />
        </>
      ) : (
        <>
          <Pair>
            <NumberField
              label="Columns"
              prefix={<ColumnsIcon />}
              value={layout.columns}
              min={1}
              max={12}
              onChange={(columns, merge) => onChange({ columns }, merge)}
            />
            <NumberField
              label="Rows"
              prefix={<RowsIcon />}
              value={layout.rows}
              min={1}
              max={12}
              onChange={(rows, merge) => onChange({ rows }, merge)}
            />
          </Pair>
          <Select
            label="Align items"
            value={layout.align}
            options={ALIGN_OPTIONS}
            onChange={(align) => onChange({ align })}
          />
        </>
      )}
      <Pair>
        <NumberField
          label="Horizontal padding"
          prefix={<PaddingXGlyph />}
          value={layout.paddingX}
          min={0}
          max={MAX_SPACING}
          onChange={(paddingX, merge) => onChange({ paddingX }, merge)}
        />
        <NumberField
          label="Vertical padding"
          prefix={<PaddingYGlyph />}
          value={layout.paddingY}
          min={0}
          max={MAX_SPACING}
          onChange={(paddingY, merge) => onChange({ paddingY }, merge)}
        />
      </Pair>
      <Pair>
        <NumberField
          label="Gap"
          prefix={<GapGlyph />}
          value={layout.gap}
          min={0}
          max={MAX_SPACING}
          onChange={(gap, merge) => onChange({ gap }, merge)}
        />
        <Checkbox
          label="Clip content"
          checked={layout.clip}
          onChange={(clip) => onChange({ clip })}
          className="pl-[9px]"
        />
      </Pair>
    </Section>
  );
}
