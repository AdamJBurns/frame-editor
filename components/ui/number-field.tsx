"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { clamp, round } from "@/lib/color";
import { cn } from "@/lib/cn";
import { evaluate } from "@/lib/expression";

/** Pointer travel, in pixels, per step while scrubbing. */
const SCRUB_PX = 2;
/** Each scrub is its own undo step, however many values it passes through. */
let scrubs = 0;

export type NumberFieldProps = {
  /** Accessible name, e.g. "Width". */
  label: string;
  value: number;
  /** `merge` is set for scrubbing and arrow keys, so a run of changes undoes in one go. */
  onChange: (value: number, merge?: string) => void;
  /** A letter or icon before the value. Drag it sideways to scrub. */
  prefix?: ReactNode;
  /** Shown after the value, e.g. "%" or "°". */
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Decimal places kept. */
  precision?: number;
  /** Values past one end come back from the other, for angles. */
  wrap?: boolean;
  align?: "start" | "center";
  size?: "md" | "sm";
  className?: string;
};

/**
 * A number input in the design's field style. Accepts arithmetic ("457 + 24"), steps with
 * the arrow keys (Shift for ×10) and scrubs when its prefix is dragged.
 */
export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix = "",
  min = -Infinity,
  max = Infinity,
  step = 1,
  precision = 0,
  wrap = false,
  align = "start",
  size = "md",
  className,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const justFocused = useRef(false);
  const shown = `${formatNumber(value, precision)}${suffix}`;

  const fit = (n: number) => {
    const rounded = round(n, precision);
    if (!wrap || !Number.isFinite(min) || !Number.isFinite(max)) return clamp(rounded, min, max);
    const span = max - min;
    return ((((rounded - min) % span) + span) % span) + min;
  };

  const commit = (n: number, merge?: string) => {
    const next = fit(n);
    if (next !== value) onChange(next, merge);
  };

  const commitDraft = () => {
    if (draft === null) return;
    const n = evaluate(draft);
    if (n !== null) commit(n);
    setDraft(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (e.key === "Enter") {
      e.preventDefault();
      commitDraft();
      requestAnimationFrame(() => input.select());
    } else if (e.key === "Escape") {
      // A discarded edit is handled here; otherwise Escape carries on and closes the popover.
      if (draft !== null) e.stopPropagation();
      setDraft(null);
      input.blur();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const base = (draft === null ? null : evaluate(draft)) ?? value;
      const by = (e.key === "ArrowUp" ? step : -step) * (e.shiftKey ? 10 : 1);
      commit(base + by, `${label}:keys`);
      setDraft(null);
      requestAnimationFrame(() => input.select());
    }
  };

  const onScrubStart = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const start = value;
    const merge = `${label}:scrub:${++scrubs}`;
    let moved = false;
    document.documentElement.classList.add("is-scrubbing");

    const onMove = (ev: PointerEvent) => {
      const steps = Math.trunc((ev.clientX - startX) / SCRUB_PX);
      if (steps === 0 && !moved) return;
      moved = true;
      commit(start + steps * step * (ev.shiftKey ? 10 : 1), merge);
    };
    const onEnd = () => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onEnd);
      handle.removeEventListener("pointercancel", onEnd);
      document.documentElement.classList.remove("is-scrubbing");
      // A press without a drag is a click on the label: edit the value.
      if (!moved) inputRef.current?.focus();
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
  };

  return (
    <div
      className={cn(
        "flex min-w-0 items-center rounded-[7px] bg-field transition-colors duration-150 focus-within:bg-field-hover focus-within:shadow-[inset_0_0_0_1px_var(--color-accent)] hover:bg-field-hover",
        size === "md" ? "h-[30px]" : "h-[27px]",
        className,
      )}
    >
      {prefix && (
        <span
          aria-hidden
          title={`Drag to change ${label.toLowerCase()}`}
          onPointerDown={onScrubStart}
          className="flex h-full shrink-0 cursor-ew-resize touch-none items-center pr-[7px] pl-2 text-muted select-none"
        >
          {prefix}
        </span>
      )}
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        role="spinbutton"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={shown}
        value={draft ?? shown}
        onChange={(e) => setDraft(e.target.value)}
        onPointerDown={(e) => {
          if (document.activeElement === e.currentTarget) justFocused.current = false;
        }}
        onFocus={(e) => {
          justFocused.current = true;
          e.currentTarget.select();
        }}
        onMouseUp={(e) => {
          // Keep the select-all from focusing; the mouseup would otherwise place a caret.
          if (justFocused.current) e.preventDefault();
          justFocused.current = false;
        }}
        onBlur={commitDraft}
        onKeyDown={onKeyDown}
        className={cn(
          "h-full w-full min-w-0 bg-transparent outline-none",
          prefix ? "pr-2" : "px-2",
          align === "center" && "text-center",
        )}
      />
    </div>
  );
}

function formatNumber(n: number, precision: number) {
  const r = round(n, precision);
  return String(Object.is(r, -0) ? 0 : r);
}
