"use client";

import { useId, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { PlusMinusGlyph } from "@/components/icons";
import { cn } from "@/lib/cn";

type SectionProps = {
  title: string;
  children: ReactNode;
  /** Folds only: whether it starts unfolded. */
  defaultOpen?: boolean;
  /**
   * Makes the +/− add and remove the section's settings, as for transforms and effects,
   * rather than only fold it. Open while added.
   */
  added?: boolean;
  onAddedChange?: (added: boolean) => void;
};

/** A titled group of controls; the +/− in its header folds it away, or adds and removes it. */
export function Section({
  title,
  children,
  defaultOpen = true,
  added,
  onAddedChange,
}: SectionProps) {
  const [folded, setFolded] = useState(!defaultOpen);
  const addable = added !== undefined;
  const open = addable ? added : !folded;
  const bodyId = useId();
  const reduceMotion = useReducedMotion();

  // Clipped only while it folds or unfolds, so focus rings at its edges show once it settles.
  // Undo can flip an added section too, so this follows `open` rather than the click.
  const [wasOpen, setWasOpen] = useState(open);
  const [folding, setFolding] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setFolding(!reduceMotion);
  }

  const toggle = () => {
    if (addable) onAddedChange?.(!added);
    else setFolded((f) => !f);
  };

  return (
    <section>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={addable ? `${added ? "Remove" : "Add"} ${title.toLowerCase()}` : undefined}
          title={addable ? `${added ? "Remove" : "Add"} ${title.toLowerCase()}` : undefined}
          onClick={toggle}
          className="group/section flex h-[46px] w-full items-center justify-between px-4 text-left text-[13px] font-medium focus-visible:-outline-offset-2"
        >
          {title}
          <PlusMinusGlyph
            open={open}
            className="-mr-px text-fg/80 transition-colors duration-150 group-hover/section:text-fg"
          />
        </button>
      </h2>
      <div
        id={bodyId}
        inert={!open}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === "grid-template-rows") {
            setFolding(false);
          }
        }}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-[240ms] ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        {/* Positioned, so its clip also holds in visually hidden inputs. */}
        <div className={cn("relative min-h-0", (folding || !open) && "overflow-hidden")}>
          <div className="flex flex-col gap-[7px] px-4 pb-[14px]">{children}</div>
        </div>
      </div>
    </section>
  );
}

/** Two controls side by side. */
export function Pair({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2">{children}</div>;
}
