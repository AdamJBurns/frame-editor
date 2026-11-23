"use client";

import { useSyncExternalStore } from "react";
import { EyedropperIcon } from "@/components/icons";
import { parseHex, type Rgb } from "@/lib/color";
import { cn } from "@/lib/cn";

/** The EyeDropper API, so far in Chromium browsers only. */
type EyeDropperApi = new () => { open: () => Promise<{ sRGBHex: string }> };

const subscribe = () => () => {};
const isSupported = () => "EyeDropper" in window;
const isSupportedOnServer = () => false;

/** Picks a colour from anywhere on screen. Shown disabled where the browser can't. */
export function EyedropperButton({ onPick }: { onPick: (rgb: Rgb) => void }) {
  const supported = useSyncExternalStore(subscribe, isSupported, isSupportedOnServer);

  const pick = async () => {
    if (!supported) return;
    const EyeDropper = (window as unknown as { EyeDropper: EyeDropperApi }).EyeDropper;
    try {
      const { sRGBHex } = await new EyeDropper().open();
      const rgb = parseHex(sRGBHex);
      if (rgb) onPick(rgb);
    } catch {
      // Escape cancels the pick; nothing to do.
    }
  };

  return (
    <button
      type="button"
      onClick={pick}
      aria-label="Pick a colour from the screen"
      aria-disabled={!supported}
      title={supported ? "Pick from screen" : "This browser doesn't support the eyedropper"}
      className={cn(
        "-ml-px grid h-7 w-5 shrink-0 place-items-center rounded-[5px] text-muted transition-colors duration-150",
        supported ? "hover:text-fg" : "cursor-not-allowed opacity-50",
      )}
    >
      <EyedropperIcon />
    </button>
  );
}
