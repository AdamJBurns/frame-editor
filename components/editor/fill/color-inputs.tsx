"use client";

import { useState, type KeyboardEvent } from "react";
import { Dropdown, MenuCaret, MenuItem } from "@/components/ui/dropdown";
import { NumberField } from "@/components/ui/number-field";
import { Swatch } from "@/components/ui/swatch";
import {
  COLOR_FORMATS,
  formatColor,
  parseColor,
  round,
  toCss,
  type ColorFormat,
  type Hsva,
} from "@/lib/color";
import { cn } from "@/lib/cn";

/** Sized to fit the longest value in each format. */
const VALUE_WIDTHS: Record<ColorFormat, string> = {
  hex: "w-[75px]",
  rgb: "w-[104px]",
  hsl: "w-[116px]",
  hsb: "w-[116px]",
};

type ColorProps = { color: Hsva; onChange: (color: Hsva, merge?: string) => void };

/** The colour as text: a format menu, the value in that format, and its alpha. */
export function ColorInputs({
  color,
  onChange,
  format,
  onFormatChange,
}: ColorProps & { format: ColorFormat; onFormatChange: (format: ColorFormat) => void }) {
  return (
    <div className="mt-2 flex h-[27px] items-center gap-[5px]">
      <FormatMenu format={format} onChange={onFormatChange} />
      <ValueField color={color} onChange={onChange} format={format} />
      <NumberField
        label="Alpha"
        suffix="%"
        value={round(color.a * 100)}
        min={0}
        max={100}
        size="sm"
        align="center"
        onChange={(a, merge) => onChange({ ...color, a: a / 100 }, merge)}
        className="w-[45px] shrink-0"
      />
    </div>
  );
}

function FormatMenu({
  format,
  onChange,
}: {
  format: ColorFormat;
  onChange: (format: ColorFormat) => void;
}) {
  return (
    <Dropdown
      className="mr-auto -ml-1"
      trigger={({ open, toggle, menuId, triggerId }) => (
        <button
          id={triggerId}
          type="button"
          onClick={toggle}
          aria-label={`Colour format: ${format.toUpperCase()}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          className="flex h-[27px] items-center gap-[6px] rounded-[6px] px-1 transition-colors duration-150 hover:bg-field focus-visible:outline-offset-0"
        >
          {format.toUpperCase()}
          <MenuCaret open={open} size={14} className="text-dim" />
        </button>
      )}
    >
      {(close) =>
        COLOR_FORMATS.map((option) => (
          <MenuItem
            key={option}
            checked={option === format}
            onSelect={() => {
              onChange(option);
              close();
            }}
          >
            {option.toUpperCase()}
          </MenuItem>
        ))
      }
    </Dropdown>
  );
}

/** Typed colours apply on Enter or blur; anything unreadable puts the old value back. */
function ValueField({ color, onChange, format }: ColorProps & { format: ColorFormat }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = formatColor(color, format);

  const commit = () => {
    if (draft === null) return;
    const next = parseColor(draft, format, color);
    if (next) onChange(next);
    setDraft(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
      requestAnimationFrame(() => input.select());
    } else if (e.key === "Escape") {
      if (draft !== null) e.stopPropagation();
      setDraft(null);
      input.blur();
    }
  };

  return (
    <div
      className={cn(
        "flex h-[27px] shrink-0 items-center gap-2 rounded-[7px] bg-field pr-[6px] pl-[5px] transition-colors duration-150 focus-within:bg-field-hover focus-within:shadow-[inset_0_0_0_1px_var(--color-accent)] hover:bg-field-hover",
        VALUE_WIDTHS[format],
      )}
    >
      <Swatch background={toCss(color)} className="size-[14px] rounded-[3px]" />
      <input
        type="text"
        aria-label={`Colour, ${format.toUpperCase()}`}
        autoComplete="off"
        spellCheck={false}
        value={draft ?? shown}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={commit}
        onKeyDown={onKeyDown}
        className="h-full w-full min-w-0 bg-transparent outline-none"
      />
    </div>
  );
}
