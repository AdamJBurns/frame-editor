import type { Insets } from "@/lib/camera";
import type { Size } from "@/lib/geometry";

// The floating panels' sizes, in pixels. They must match the Tailwind sizes in `FrameEditor`,
// so the canvas fits its page into the space the panels leave.
const GUTTER = 12;
const LAYERS_WIDTH = 240;
const PANEL_WIDTH = 320;
const TOOLBAR_HEIGHT = 44;
const PREVIEW_BAR_HEIGHT = 40;
/** Narrower than this, the panel becomes a bottom sheet of this share of the height. */
const SHEET_BELOW = 680;
const SHEET_SHARE = 0.46;
/** Narrower than this, layers are hidden. */
const LAYERS_FROM = 1024;

/** How much of the screen the panels cover on each side. */
export function chromeInsets(screen: Size, preview: boolean): Insets {
  if (preview) return { top: GUTTER * 2 + PREVIEW_BAR_HEIGHT, right: 0, bottom: 0, left: 0 };
  if (screen.width < SHEET_BELOW) {
    return {
      top: GUTTER * 2 + TOOLBAR_HEIGHT,
      right: 0,
      bottom: Math.round(screen.height * SHEET_SHARE),
      left: 0,
    };
  }
  return {
    top: 0,
    right: GUTTER * 2 + PANEL_WIDTH,
    bottom: 0,
    left: screen.width >= LAYERS_FROM ? GUTTER * 2 + LAYERS_WIDTH : 0,
  };
}
