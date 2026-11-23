"use client";

import type { Ref } from "react";
import type { FrameEditor } from "@/components/editor/use-frame-editor";
import { cn } from "@/lib/cn";
import { fillCss, fillLabel, solidColor, type OptionalGroup } from "@/lib/frame";
import { CursorSection } from "./cursor-section";
import { EffectSection } from "./effect-section";
import { LayoutSection } from "./layout-section";
import { OverlaysSection } from "./overlays-section";
import { PositionSection } from "./position-section";
import { SizeSection } from "./size-section";
import { StylesSection } from "./styles-section";
import { TransformsSection } from "./transforms-section";

/** The selected frame's properties, one section per concern. */
export function PropertiesPanel({
  ref,
  editor,
  popoverId,
  onToggleFill,
  fillRowRef,
  fillButtonRef,
  className,
  inert,
}: {
  ref?: Ref<HTMLElement>;
  editor: FrameEditor;
  popoverId: string;
  onToggleFill: () => void;
  fillRowRef: Ref<HTMLDivElement>;
  fillButtonRef: Ref<HTMLButtonElement>;
  className?: string;
  inert?: boolean;
}) {
  const { frame, fill, token } = editor;
  const solid = solidColor(editor.doc);
  const addable = (key: OptionalGroup) => ({
    added: frame.enabled[key],
    onAddedChange: (added: boolean) => editor.enableGroup(key, added),
  });

  return (
    <aside
      ref={ref}
      aria-label="Frame properties"
      inert={inert}
      className={cn("divide-y divide-line rounded-[16px] bg-panel shadow-float", className)}
    >
      <PositionSection alignX={frame.alignX} alignY={frame.alignY} onChange={editor.changeFrame} />
      <SizeSection width={frame.width} height={frame.height} onChange={editor.changeFrame} />
      <LayoutSection layout={frame.layout} onChange={editor.changeLayout} />
      <StylesSection
        fill={{
          swatch: fillCss(fill, solid),
          label: fillLabel(fill, solid, token ?? undefined),
          tokenName: fill.type === "solid" ? (token?.name ?? null) : null,
          open: editor.fillOpen,
          popoverId,
          onToggle: onToggleFill,
          onDetach: editor.detach,
          rowRef: fillRowRef,
          buttonRef: fillButtonRef,
        }}
        opacity={frame.opacity}
        radius={frame.radius}
        onChange={editor.changeFrame}
      />
      <TransformsSection
        {...addable("transform")}
        transform={frame.transform}
        onChange={(patch, merge) => editor.changeGroup("transform", patch, merge)}
      />
      <EffectSection
        {...addable("effect")}
        effect={frame.effect}
        onChange={(patch, merge) => editor.changeGroup("effect", patch, merge)}
      />
      <OverlaysSection
        {...addable("overlay")}
        overlay={frame.overlay}
        onChange={(patch, merge) => editor.changeGroup("overlay", patch, merge)}
      />
      <CursorSection
        {...addable("cursor")}
        cursor={frame.cursor}
        onChange={(cursor) => editor.changeFrame({ cursor })}
      />
    </aside>
  );
}
