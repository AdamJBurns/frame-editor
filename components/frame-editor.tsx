"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { Canvas, isCanvasFocus } from "@/components/editor/canvas/canvas";
import { useCamera } from "@/components/editor/canvas/use-camera";
import { FillPopover } from "@/components/editor/fill/fill-popover";
import { LayersPanel } from "@/components/editor/layers-panel";
import { PropertiesPanel } from "@/components/editor/panel/properties-panel";
import { PreviewBar } from "@/components/editor/preview-bar";
import { Toolbar } from "@/components/editor/toolbar";
import { useFrameEditor } from "@/components/editor/use-frame-editor";
import { cn } from "@/lib/cn";

/** Text fields keep their own undo, so the editor's shortcuts leave them alone. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches(
      "textarea, select, input:not([type=checkbox], [type=radio], [type=range], [type=file])",
    ));

const ARROWS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
/** Pixels an arrow key moves the frame, and with Shift. */
const NUDGE = 1;
const NUDGE_SHIFT = 10;

// While previewing, the panels slide off their own sides.
const SLIDE = "transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none";
const HIDE_LEFT = "pointer-events-none -translate-x-[calc(100%+24px)] opacity-0";
const HIDE_RIGHT = "pointer-events-none translate-x-[calc(100%+24px)] opacity-0";

// The sizes `chromeInsets` fits the canvas around: layers 240 wide from 1024px, the panel
// 320 wide under a 44px toolbar, and below 680px a toolbar on top and a bottom sheet.
const LAYERS =
  "fixed top-3 left-3 z-20 max-h-[calc(100dvh-24px)] scrollbar-subtle overflow-y-auto max-[1023px]:hidden";
const TOOLBAR = "fixed top-3 right-3 z-20 w-[320px] max-[679px]:left-3 max-[679px]:w-auto";
const PANEL =
  "fixed top-16 right-3 z-20 max-h-[calc(100dvh-76px)] w-[320px] scrollbar-subtle overflow-y-auto overscroll-contain max-[679px]:top-auto max-[679px]:right-0 max-[679px]:bottom-0 max-[679px]:left-0 max-[679px]:max-h-[46dvh] max-[679px]:w-auto max-[679px]:rounded-b-none";

/**
 * The editor: the frame on a canvas, layers on the left, its properties on the right and the
 * fill popover beside them. Preview hides the panels and plays the frame's overlay and cursor.
 */
export function FrameEditor() {
  const editor = useFrameEditor();
  const [selected, setSelected] = useState(true);
  const [preview, setPreview] = useState(false);
  const view = useCamera(editor.doc.page, preview);
  const popoverId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const fillRowRef = useRef<HTMLDivElement>(null);
  const fillButtonRef = useRef<HTMLButtonElement>(null);
  const previewButtonRef = useRef<HTMLButtonElement>(null);
  const { frame } = editor;
  const { undo, redo, nudge, fillOpen, toggleFill, closeFill } = editor;
  const { zoomBy, zoomTo, fit } = view;

  const select = useCallback(
    (next: boolean) => {
      setSelected(next);
      if (!next) closeFill();
    },
    [closeFill],
  );

  const startPreview = () => {
    closeFill();
    setPreview(true);
  };

  const exitPreview = useCallback(() => {
    setPreview(false);
    requestAnimationFrame(() => previewButtonRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      const run = (action: () => void) => {
        e.preventDefault();
        action();
      };

      if (mod && !e.altKey && key === "z") return run(e.shiftKey ? redo : undo);
      if (mod && !e.altKey && key === "y" && !e.shiftKey) return run(redo);
      if (preview) {
        if (e.key === "Escape") run(exitPreview);
        return;
      }
      if (mod && (key === "=" || key === "+")) return run(() => zoomBy(1));
      if (mod && key === "-") return run(() => zoomBy(-1));
      if (mod && key === "0") return run(() => zoomTo(1));
      if (!mod && e.shiftKey && e.code === "Digit1") return run(fit);
      if (!mod && e.shiftKey && e.code === "Digit0") return run(() => zoomTo(1));

      // The rest act on the selection, and only while nothing else has focus.
      if (!selected || !isCanvasFocus(e.target)) return;
      const arrow = ARROWS[e.key];
      if (arrow && !mod && !e.altKey) {
        const step = e.shiftKey ? NUDGE_SHIFT : NUDGE;
        return run(() => nudge(arrow[0] * step, arrow[1] * step));
      }
      // The fill popover takes the first Escape.
      if (e.key === "Escape" && !fillOpen) run(() => select(false));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, nudge, preview, exitPreview, zoomBy, zoomTo, fit, selected, fillOpen, select]);

  const onToggleFill = useCallback(() => {
    if (!fillOpen) {
      requestAnimationFrame(() =>
        document.getElementById(popoverId)?.focus({ preventScroll: true }),
      );
    }
    toggleFill();
  }, [fillOpen, popoverId, toggleFill]);

  // Focus goes back to the fill row only if it was in the popover; Escape can come from anywhere.
  const onCloseFill = useCallback(() => {
    const active = document.activeElement;
    const hadFocus =
      !active || active === document.body || document.getElementById(popoverId)?.contains(active);
    closeFill();
    if (hadFocus) fillButtonRef.current?.focus({ preventScroll: true });
  }, [closeFill, popoverId]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 overflow-hidden">
        <h1 className="sr-only">Frame editor</h1>
        <Canvas
          editor={editor}
          view={view}
          selected={selected}
          onSelect={select}
          preview={preview}
        />

        <LayersPanel
          page={editor.doc.page}
          frame={frame}
          selected={selected}
          onSelect={() => select(true)}
          inert={preview}
          className={cn(LAYERS, SLIDE, preview && HIDE_LEFT)}
        />

        <Toolbar
          canUndo={editor.canUndo}
          canRedo={editor.canRedo}
          onUndo={undo}
          onRedo={redo}
          zoom={view.camera?.zoom ?? 1}
          onZoomBy={zoomBy}
          onZoomTo={zoomTo}
          onFit={fit}
          onPreview={startPreview}
          previewRef={previewButtonRef}
          inert={preview}
          className={cn(TOOLBAR, SLIDE, preview && HIDE_RIGHT)}
        />

        {selected ? (
          <PropertiesPanel
            ref={panelRef}
            editor={editor}
            popoverId={popoverId}
            onToggleFill={onToggleFill}
            fillRowRef={fillRowRef}
            fillButtonRef={fillButtonRef}
            inert={preview}
            className={cn(PANEL, SLIDE, preview && HIDE_RIGHT)}
          />
        ) : (
          <section
            aria-label="Properties"
            inert={preview}
            className={cn(
              "fixed top-16 right-3 z-20 w-[320px] rounded-[16px] bg-panel px-4 pt-[14px] pb-4 shadow-float max-[679px]:top-auto max-[679px]:right-0 max-[679px]:bottom-0 max-[679px]:left-0 max-[679px]:w-auto max-[679px]:rounded-b-none",
              SLIDE,
              preview && HIDE_RIGHT,
            )}
          >
            <h2 className="text-[13px] font-medium">Nothing selected</h2>
            <p className="mt-1 leading-[1.45] text-soft">
              Select {frame.name.toLowerCase()} on the canvas or in Layers to edit it.
            </p>
            <button
              type="button"
              onClick={() => select(true)}
              className="mt-3 h-[30px] rounded-[7px] bg-field px-3 transition-colors duration-150 hover:bg-field-hover"
            >
              Select {frame.name.toLowerCase()}
            </button>
          </section>
        )}

        <AnimatePresence>
          {/* Placed from the panel's position, so it waits for the client. */}
          {view.camera && selected && fillOpen && !preview && (
            <FillPopover
              key="fill"
              id={popoverId}
              editor={editor}
              anchorRef={fillRowRef}
              besideRef={panelRef}
              onClose={onCloseFill}
              onDismiss={closeFill}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {preview && (
            <PreviewBar
              key="preview"
              trigger={frame.enabled.overlay ? frame.overlay.trigger : null}
              onExit={exitPreview}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
