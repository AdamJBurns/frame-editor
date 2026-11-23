"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { OverlayTrigger } from "@/lib/frame";
import { EASE_OUT } from "@/lib/motion";

const HINTS: Record<OverlayTrigger, string> = {
  tap: "Click the frame to open its overlay",
  hover: "Hover over the frame to show its overlay",
  press: "Hold the frame down to show its overlay",
};

/** Shown while previewing: what to try, and the way back to editing. */
export function PreviewBar({
  trigger,
  onExit,
}: {
  trigger: OverlayTrigger | null;
  onExit: () => void;
}) {
  const exitRef = useRef<HTMLButtonElement>(null);

  // The toolbar's Preview button just went inert, so focus comes here.
  useEffect(() => {
    exitRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: EASE_OUT } }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className="fixed top-3 left-1/2 z-30 flex h-[40px] -translate-x-1/2 items-center gap-3 rounded-full bg-panel pr-[5px] pl-4 whitespace-nowrap shadow-float"
    >
      <span className="flex items-center gap-2 font-medium">
        <span aria-hidden className="size-[6px] rounded-full bg-[#22c55e]" />
        Preview
      </span>
      <span className="text-muted max-[560px]:hidden">
        {trigger ? HINTS[trigger] : "Add an overlay to the frame to try it here"}
      </span>
      <button
        ref={exitRef}
        type="button"
        onClick={onExit}
        className="flex h-[30px] items-center gap-2 rounded-full bg-field pr-[6px] pl-3 transition-colors duration-150 hover:bg-field-hover"
      >
        Exit
        <kbd className="rounded-[5px] bg-raised px-[6px] py-px font-sans text-[10.5px] text-soft">
          Esc
        </kbd>
      </button>
    </motion.div>
  );
}
