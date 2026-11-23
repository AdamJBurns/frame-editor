"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { Overlay, OverlayPosition, OverlayTrigger } from "@/lib/frame";
import { EASE_OUT } from "@/lib/motion";

const PLACEMENTS: Record<
  OverlayPosition,
  { className: string; from: { x?: number; y?: number; scale?: number } }
> = {
  center: {
    className: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
    from: { scale: 0.96 },
  },
  top: { className: "top-6 left-1/2 -translate-x-1/2", from: { y: -16 } },
  bottom: { className: "bottom-6 left-1/2 -translate-x-1/2", from: { y: 16 } },
  left: { className: "top-1/2 left-6 -translate-y-1/2", from: { x: -16 } },
  right: { className: "top-1/2 right-6 -translate-y-1/2", from: { x: 16 } },
};

const BEHAVIOUR: Record<OverlayTrigger, string> = {
  tap: "Opened with a click. Click outside it or press Esc to close it.",
  hover: "Shown while the pointer is over the frame.",
  press: "Shown while the frame is held down.",
};

/** What the frame opens in the preview, over a dimmed page if it asks for one. */
export function PrototypeOverlay({
  overlay,
  open,
  onClose,
}: {
  overlay: Overlay;
  open: boolean;
  onClose: () => void;
}) {
  const placement = PLACEMENTS[overlay.position];
  // Hover and press overlays let the pointer through, so the frame keeps its hover and press.
  const passive = overlay.trigger !== "tap";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          onPointerDown={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className={cn(
            "absolute inset-0",
            overlay.dim && "bg-black/50",
            passive && "pointer-events-none",
          )}
        />
      )}
      {open && (
        <motion.div
          key="overlay"
          role="dialog"
          aria-label="Overlay"
          initial={{ opacity: 0, ...placement.from }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, ...placement.from, transition: { duration: 0.15, ease: EASE_OUT } }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          onPointerDown={(e) => e.stopPropagation()}
          className={cn(
            "absolute w-[280px] rounded-[16px] bg-panel p-4 shadow-float",
            placement.className,
            passive && "pointer-events-none",
          )}
        >
          <h3 className="text-[14px] font-medium">Overlay</h3>
          <p className="mt-1 leading-[1.45] text-soft">{BEHAVIOUR[overlay.trigger]}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
