"use client";

import type { ReactNode } from "react";
import { FrameIcon, LogoIcon, PageIcon, TileIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { Frame, Page } from "@/lib/frame";

const ROW = "flex h-[30px] items-center gap-2 rounded-[7px] pr-2";
/** Indent per level of the tree. */
const INDENT = 16;

/** The project, and the layers in it. Only the frame can be selected. */
export function LayersPanel({
  page,
  frame,
  selected,
  onSelect,
  className,
  inert,
}: {
  page: Page;
  frame: Frame;
  selected: boolean;
  onSelect: () => void;
  className?: string;
  inert?: boolean;
}) {
  return (
    <aside
      aria-label="Layers"
      inert={inert}
      className={cn("w-[240px] rounded-[16px] bg-panel shadow-float", className)}
    >
      <div className="flex h-[52px] items-center gap-[10px] border-b border-line px-4">
        <span className="grid size-6 place-items-center rounded-[7px] bg-accent text-white">
          <LogoIcon />
        </span>
        <span className="text-[13px] font-medium">Playground</span>
      </div>
      <h2 className="flex h-[42px] items-center px-4 text-[13px] font-medium">Layers</h2>
      <ul className="flex flex-col gap-px px-2 pb-2">
        <Layer depth={0} icon={<PageIcon />}>
          {page.name}
        </Layer>
        <li>
          <button
            type="button"
            onClick={onSelect}
            aria-current={selected || undefined}
            className={cn(
              ROW,
              "w-full text-left transition-colors duration-150 focus-visible:outline-offset-0",
              selected ? "bg-raised text-fg" : "text-fg hover:bg-field",
            )}
            style={{ paddingLeft: 8 + INDENT }}
          >
            <FrameIcon className={selected ? "text-selection" : "text-muted"} />
            {frame.name}
          </button>
        </li>
        {frame.children.map((tile) => (
          <Layer key={tile.id} depth={2} icon={<TileIcon />}>
            {tile.name}
          </Layer>
        ))}
      </ul>
    </aside>
  );
}

function Layer({ depth, icon, children }: { depth: number; icon: ReactNode; children: ReactNode }) {
  return (
    <li className={cn(ROW, "text-soft")} style={{ paddingLeft: 8 + depth * INDENT }}>
      <span className="flex text-muted">{icon}</span>
      {children}
    </li>
  );
}
