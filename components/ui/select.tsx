"use client";

import type { ReactNode } from "react";
import { Dropdown, MenuCaret, MenuItem } from "@/components/ui/dropdown";
import { cn } from "@/lib/cn";
import { labelOf, type Option } from "@/lib/frame";

/** A single-choice select that looks like a field. */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  prefix,
  className,
}: {
  /** Accessible name; the current value is read after it. */
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  /** An icon before the value. */
  prefix?: ReactNode;
  className?: string;
}) {
  const current = labelOf(options, value);
  return (
    <Dropdown
      className={cn("min-w-0", className)}
      trigger={({ open, toggle, menuId, triggerId }) => (
        <button
          id={triggerId}
          type="button"
          onClick={toggle}
          aria-label={`${label}: ${current}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          className={cn(
            "flex h-[30px] w-full items-center gap-[7px] rounded-[7px] pr-[10px] text-left transition-colors duration-150 focus-visible:outline-offset-0",
            prefix ? "pl-2" : "pl-3",
            open ? "bg-field-hover" : "bg-field hover:bg-field-hover",
          )}
        >
          {prefix && <span className="flex shrink-0 text-muted">{prefix}</span>}
          <span className="min-w-0 flex-1 truncate">{current}</span>
          <MenuCaret open={open} className="text-muted" />
        </button>
      )}
    >
      {(close) =>
        options.map((option) => (
          <MenuItem
            key={option.value}
            checked={option.value === value}
            onSelect={() => {
              onChange(option.value);
              close();
            }}
          >
            {option.label}
          </MenuItem>
        ))
      }
    </Dropdown>
  );
}
