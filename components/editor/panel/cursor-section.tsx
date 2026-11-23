"use client";

import { CursorIcon } from "@/components/icons";
import { Select } from "@/components/ui/select";
import { CURSOR_OPTIONS, type CursorType } from "@/lib/frame";
import { Pair, Section } from "./section";
import type { Addable } from "./types";

/** The pointer shown over the frame in a prototype, with a patch to try it on. */
export function CursorSection({
  cursor,
  onChange,
  ...addable
}: Addable & {
  cursor: CursorType;
  onChange: (cursor: CursorType) => void;
}) {
  return (
    <Section title="Cursor" {...addable}>
      <Pair>
        <Select
          label="Cursor"
          value={cursor}
          options={CURSOR_OPTIONS}
          prefix={<CursorIcon />}
          onChange={onChange}
        />
        <div
          style={{ cursor }}
          className="grid h-[30px] place-items-center rounded-[7px] border border-dashed border-outline text-muted"
        >
          Hover to try
        </div>
      </Pair>
    </Section>
  );
}
