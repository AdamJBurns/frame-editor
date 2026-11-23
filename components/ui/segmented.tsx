"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SegmentOption<T extends string> = { value: T; label: string; icon?: ReactNode };

const PAD = 2;
const GAP = 2;

/** One choice from a few, as segments with a sliding thumb. Arrow keys move the choice. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  iconOnly = false,
  quiet = false,
  size = "md",
  className,
}: {
  label: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  /** Centred icons alone; labels become tooltips and accessible names. */
  iconOnly?: boolean;
  /** Keeps the icons grey when selected, for icons that preview something (fill types). */
  quiet?: boolean;
  size?: "md" | "sm";
  className?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? index + 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? index - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? options.length - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    const i = (next + options.length) % options.length;
    onChange(options[i].value);
    groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[i]?.focus();
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      style={{ padding: PAD, gap: GAP }}
      className={cn(
        "relative flex rounded-[7px] bg-field",
        size === "md" ? "h-[30px]" : "h-[27px]",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute rounded-[5px] bg-raised transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          top: PAD,
          bottom: PAD,
          left: PAD,
          width: `calc((100% - ${PAD * 2 + GAP * (options.length - 1)}px) / ${options.length})`,
          transform: `translateX(calc(${index} * (100% + ${GAP}px)))`,
        }}
      />
      {options.map((option, i) => {
        const selected = i === index;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={iconOnly ? option.label : undefined}
            title={iconOnly ? option.label : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex min-w-0 flex-1 items-center rounded-[5px] transition-colors duration-150 focus-visible:outline-offset-0",
              iconOnly ? "justify-center" : "gap-[7px] pl-[6px]",
              quiet
                ? selected
                  ? "text-[#8a8a8a]"
                  : "text-[#686868] hover:text-[#8a8a8a]"
                : selected
                  ? "text-fg"
                  : "text-muted hover:text-soft",
            )}
          >
            {option.icon && <span className="flex shrink-0">{option.icon}</span>}
            {!iconOnly && <span className="truncate">{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
