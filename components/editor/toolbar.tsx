"use client";

import type { ReactNode, Ref } from "react";
import { PlayIcon, RedoIcon, UndoIcon, ZoomInIcon, ZoomOutIcon } from "@/components/icons";
import { Dropdown, MenuCaret, MenuItem } from "@/components/ui/dropdown";
import { cn } from "@/lib/cn";
import { useShortcutLabel, type Shortcut } from "./use-shortcut-label";

const SHORTCUTS = {
  undo: { mod: true, key: "Z" },
  redo: { mod: true, shift: true, key: "Z" },
  zoomIn: { mod: true, key: "+" },
  zoomOut: { mod: true, key: "−" },
  fit: { shift: true, key: "1" },
  actualSize: { shift: true, key: "0" },
} satisfies Record<string, Shortcut>;

/** History, zoom and the way into the preview. */
export function Toolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomBy,
  onZoomTo,
  onFit,
  onPreview,
  previewRef,
  className,
  inert,
}: {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomBy: (direction: 1 | -1) => void;
  onZoomTo: (zoom: number) => void;
  onFit: () => void;
  onPreview: () => void;
  previewRef?: Ref<HTMLButtonElement>;
  className?: string;
  inert?: boolean;
}) {
  const label = useShortcutLabel();
  const percent = `${Math.round(zoom * 100)}%`;

  return (
    <div
      role="group"
      aria-label="Editor"
      inert={inert}
      className={cn(
        "flex h-[44px] items-center gap-[2px] rounded-[14px] bg-panel px-[7px] shadow-float",
        className,
      )}
    >
      <ToolButton
        label="Undo"
        shortcut={label(SHORTCUTS.undo)}
        onClick={onUndo}
        disabled={!canUndo}
      >
        <UndoIcon />
      </ToolButton>
      <ToolButton
        label="Redo"
        shortcut={label(SHORTCUTS.redo)}
        onClick={onRedo}
        disabled={!canRedo}
      >
        <RedoIcon />
      </ToolButton>
      <span aria-hidden className="mx-[6px] h-4 w-px bg-line" />
      <ToolButton label="Zoom out" shortcut={label(SHORTCUTS.zoomOut)} onClick={() => onZoomBy(-1)}>
        <ZoomOutIcon />
      </ToolButton>
      <Dropdown
        trigger={({ open, toggle, menuId, triggerId }) => (
          <button
            id={triggerId}
            type="button"
            onClick={toggle}
            aria-label={`Zoom: ${percent}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            className={cn(
              "flex h-[30px] min-w-[64px] items-center justify-center gap-1 rounded-[8px] pr-[6px] pl-2 tabular-nums transition-colors duration-150",
              open ? "bg-field text-fg" : "text-soft hover:bg-field hover:text-fg",
            )}
          >
            {percent}
            <MenuCaret open={open} size={12} className="text-muted" />
          </button>
        )}
      >
        {(close) => {
          const item = (text: string, run: () => void, shortcut?: Shortcut) => (
            <MenuItem
              onSelect={() => {
                run();
                close();
              }}
            >
              <span className="flex items-center justify-between gap-8">
                {text}
                {shortcut && <kbd className="font-sans text-muted">{label(shortcut)}</kbd>}
              </span>
            </MenuItem>
          );
          return (
            <>
              {item("Zoom in", () => onZoomBy(1), SHORTCUTS.zoomIn)}
              {item("Zoom out", () => onZoomBy(-1), SHORTCUTS.zoomOut)}
              {item("Zoom to fit", onFit, SHORTCUTS.fit)}
              <div role="separator" className="mx-1 my-1 h-px bg-raised" />
              {item("Zoom to 50%", () => onZoomTo(0.5))}
              {item("Zoom to 100%", () => onZoomTo(1), SHORTCUTS.actualSize)}
              {item("Zoom to 200%", () => onZoomTo(2))}
            </>
          );
        }}
      </Dropdown>
      <ToolButton label="Zoom in" shortcut={label(SHORTCUTS.zoomIn)} onClick={() => onZoomBy(1)}>
        <ZoomInIcon />
      </ToolButton>
      <button
        ref={previewRef}
        type="button"
        onClick={onPreview}
        className="ml-auto flex h-[30px] items-center gap-[7px] rounded-[8px] bg-accent pr-3 pl-[10px] font-medium text-white transition-colors duration-150 hover:bg-[#7a3df2]"
      >
        <PlayIcon />
        Preview
      </button>
    </div>
  );
}

function ToolButton({
  label,
  shortcut,
  onClick,
  disabled,
  children,
}: {
  label: string;
  shortcut: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={`${label} (${shortcut})`}
      className="grid size-[30px] place-items-center rounded-[8px] text-soft transition-colors duration-150 hover:bg-field hover:text-fg disabled:text-dim disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
