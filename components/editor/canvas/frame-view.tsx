import type { HTMLAttributes } from "react";
import type { Hsva } from "@/lib/color";
import type { Frame } from "@/lib/frame";
import type { Box } from "@/lib/geometry";
import { frameStyle } from "./frame-style";

/** The frame on the page, laying out its tiles the way the panel says. */
export function FrameView({
  frame,
  solid,
  box,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement> & { frame: Frame; solid: Hsva; box: Box }) {
  return (
    <div
      {...props}
      className="absolute"
      style={{
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        ...frameStyle(frame, solid),
        ...style,
      }}
    >
      {frame.children.map((tile, i) => (
        <div
          key={tile.id}
          className="grid shrink-0 place-items-center rounded-[8px] text-[15px] font-medium text-white/85"
          style={{ width: tile.width, height: tile.height, background: tile.color }}
        >
          {i + 1}
        </div>
      ))}
    </div>
  );
}
