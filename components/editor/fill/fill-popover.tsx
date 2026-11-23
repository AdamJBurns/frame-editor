"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { isGradient, type FrameEditor } from "@/components/editor/use-frame-editor";
import {
  CloseIcon,
  ImageFillGlyph,
  LinearFillGlyph,
  RadialFillGlyph,
  SolidFillGlyph,
} from "@/components/icons";
import { Segmented, type SegmentOption } from "@/components/ui/segmented";
import { rgbToHsv, type ColorFormat } from "@/lib/color";
import { FILL_TYPE_LABELS, type FillType } from "@/lib/frame";
import { EASE_OUT } from "@/lib/motion";
import { ColorArea } from "./color-area";
import { ColorInputs } from "./color-inputs";
import { AlphaSlider, HueSlider } from "./color-slider";
import { EyedropperButton } from "./eyedropper";
import { GradientStops } from "./gradient-stops";
import { ImageFill } from "./image-fill";
import { TokenList } from "./token-list";

const FILL_TYPES: SegmentOption<FillType>[] = [
  { value: "solid", label: FILL_TYPE_LABELS.solid, icon: <SolidFillGlyph /> },
  { value: "linear", label: FILL_TYPE_LABELS.linear, icon: <LinearFillGlyph /> },
  { value: "radial", label: FILL_TYPE_LABELS.radial, icon: <RadialFillGlyph /> },
  { value: "image", label: FILL_TYPE_LABELS.image, icon: <ImageFillGlyph /> },
];

/** Space between the popover and the panel, and the closest it comes to the window's edges. */
const GAP = 8;
const EDGE = 12;
/** Lines the popover's title up with the fill row. */
const TITLE_OFFSET = 7;
/** Narrower than this the popover is a bottom sheet, placed by its classes. */
const SHEET_QUERY = "(max-width: 679px)";

/**
 * The fill's editor, to the left of the panel and level with the fill row. Edits the solid
 * colour, the selected gradient stop, or a token while it's being edited. Escape or a press
 * outside closes it.
 */
export function FillPopover({
  id,
  editor,
  anchorRef,
  besideRef,
  onClose,
  onDismiss,
}: {
  id: string;
  editor: FrameEditor;
  /** The fill row: pressing it toggles the popover instead of dismissing it. */
  anchorRef: RefObject<HTMLElement | null>;
  /** The panel the popover opens beside. */
  besideRef: RefObject<HTMLElement | null>;
  /** Closes and hands focus back to the fill row: Escape and the close button. */
  onClose: () => void;
  /** Closes and leaves focus where it went: a press elsewhere. */
  onDismiss: () => void;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<ColorFormat>("hex");
  const { fill, pickerColor, setPickerColor } = editor;

  // Follows the row as the panel scrolls, and stays on screen as the popover grows.
  useLayoutEffect(() => {
    const popover = ref.current;
    const row = anchorRef.current;
    const panel = besideRef.current;
    if (!popover || !row || !panel) return;
    const sheet = window.matchMedia(SHEET_QUERY);
    const place = () => {
      if (sheet.matches) {
        popover.style.left = "";
        popover.style.top = "";
        return;
      }
      const top = row.getBoundingClientRect().top - TITLE_OFFSET;
      const bottom = window.innerHeight - EDGE - popover.offsetHeight;
      popover.style.left = `${panel.getBoundingClientRect().left - GAP - popover.offsetWidth}px`;
      popover.style.top = `${Math.max(EDGE, Math.min(top, bottom))}px`;
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(popover);
    sheet.addEventListener("change", place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      resize.disconnect();
      sheet.removeEventListener("change", place);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRef, besideRef]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (ref.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onDismiss();
    };
    // Menus and fields inside stop the Escape they use, so this only sees the rest.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anchorRef, onClose, onDismiss]);

  return (
    <motion.div
      ref={ref}
      id={id}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      initial={{ opacity: 0, transform: "scale(0.97)" }}
      animate={{ opacity: 1, transform: "scale(1)" }}
      exit={{
        opacity: 0,
        transform: "scale(0.97)",
        transition: { duration: 0.12, ease: EASE_OUT },
      }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="fixed z-40 scrollbar-subtle max-h-[calc(100dvh-24px)] w-[264px] origin-top-right overflow-y-auto overscroll-contain rounded-[16px] bg-panel shadow-float outline-none max-[679px]:bottom-3 max-[679px]:left-1/2 max-[679px]:origin-bottom max-[679px]:-translate-x-1/2"
    >
      <div className="flex h-[44px] items-center justify-between pr-[9px] pl-[14px]">
        <h2 id={titleId} className="text-[14.5px] font-medium">
          Fill
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close fill"
          title="Close"
          className="grid size-7 place-items-center rounded-[6px] text-muted transition-colors duration-150 hover:text-fg"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="px-4 pb-3">
        <Segmented
          label="Fill type"
          value={fill.type}
          options={FILL_TYPES}
          onChange={editor.changeFillType}
          iconOnly
          quiet
          size="sm"
        />
        {fill.type === "image" ? (
          <ImageFill image={fill.image} onChange={editor.changeImage} />
        ) : (
          <>
            {isGradient(fill) && (
              <GradientStops
                fill={fill}
                selectedId={editor.stop?.id ?? null}
                onSelect={editor.selectStop}
                onMove={editor.moveStop}
                onAdd={editor.addStop}
                onRemove={editor.removeStop}
                onAngleChange={editor.changeAngle}
              />
            )}
            <ColorArea className="mt-[11px]" color={pickerColor} onChange={setPickerColor} />
            <div className="mt-[11px] flex items-center gap-[10px]">
              <EyedropperButton
                onPick={(rgb) =>
                  setPickerColor({ ...rgbToHsv(rgb, pickerColor.h), a: pickerColor.a })
                }
              />
              <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <HueSlider color={pickerColor} onChange={setPickerColor} />
                <AlphaSlider color={pickerColor} onChange={setPickerColor} />
              </div>
            </div>
            <ColorInputs
              color={pickerColor}
              onChange={setPickerColor}
              format={format}
              onFormatChange={setFormat}
            />
          </>
        )}
      </div>

      {fill.type !== "image" && (
        <TokenList
          groups={editor.doc.tokenGroups}
          linkedId={fill.type === "solid" ? fill.tokenId : null}
          editingId={editor.editingToken?.id ?? null}
          onChoose={editor.chooseToken}
          onEdit={editor.startEditingToken}
          onRename={editor.renameToken}
          onDoneEditing={editor.stopEditingToken}
        />
      )}
    </motion.div>
  );
}
