import { useId, type SVGProps } from "react";

// Glyphs drawn for this project, for shapes no open-source set covers closely.

export type GlyphProps = Omit<SVGProps<SVGSVGElement>, "width" | "height"> & { size?: number };

function frame({ size = 16, ...props }: GlyphProps, viewBox = "0 0 16 16") {
  return { width: size, height: size, viewBox, "aria-hidden": true, focusable: false, ...props };
}

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** A gradient id that is safe inside `url(#…)`, the same on the server and the client. */
function useGradientId() {
  return `g${useId().replace(/[^\w-]/g, "")}`;
}

export type BarsAlign = "start" | "center" | "end";
const SHORT_BAR_OFFSET: Record<BarsAlign, number> = { start: 1.5, center: 3.25, end: 5 };

/** A short bar over a long one, the short one pushed to one side: horizontal alignment. */
export function BarsXGlyph({ align, size = 14, ...props }: GlyphProps & { align: BarsAlign }) {
  return (
    <svg {...frame({ size, ...props })} fill="currentColor">
      <rect x={SHORT_BAR_OFFSET[align]} y="2.875" width="9.5" height="4.5" rx="1.2" />
      <rect x="1.5" y="8.625" width="13" height="4.5" rx="1.2" />
    </svg>
  );
}

/** A tall bar beside a short one, the short one pushed up or down: vertical alignment. */
export function BarsYGlyph({ align, size = 14, ...props }: GlyphProps & { align: BarsAlign }) {
  return (
    <svg {...frame({ size, ...props })} fill="currentColor">
      <rect x="2.875" y="1.5" width="4.5" height="13" rx="1.2" />
      <rect x="8.625" y={SHORT_BAR_OFFSET[align]} width="4.5" height="9.5" rx="1.2" />
    </svg>
  );
}

/** A plus whose upright folds away into a minus while `open`. */
export function PlusMinusGlyph({ open, size = 15, ...props }: GlyphProps & { open: boolean }) {
  return (
    <svg {...frame({ size, ...props })} {...STROKE} strokeWidth={1.5}>
      <path d="M2.5 8h11" />
      <path
        d="M8 2.5v11"
        className="transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          transform: open ? "scaleY(0)" : "none",
        }}
      />
    </svg>
  );
}

/** Two rows, for the stack layout. */
export function StackGlyph({ size = 14, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })} fill="currentColor">
      <rect x="2.5" y="2.75" width="11" height="4.5" rx="1.2" />
      <rect x="2.5" y="8.75" width="11" height="4.5" rx="1.2" />
    </svg>
  );
}

/** Four cells, for the grid layout. */
export function GridGlyph({ size = 14, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })} fill="currentColor">
      <rect x="2.5" y="2.5" width="4.75" height="4.75" rx="1" />
      <rect x="8.75" y="2.5" width="4.75" height="4.75" rx="1" />
      <rect x="2.5" y="8.75" width="4.75" height="4.75" rx="1" />
      <rect x="8.75" y="8.75" width="4.75" height="4.75" rx="1" />
    </svg>
  );
}

/** Content between two side edges: horizontal padding. */
export function PaddingXGlyph({ size = 15, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })}>
      <path d="M2.5 3v10M13.5 3v10" {...STROKE} strokeWidth={1.3} />
      <rect x="5.25" y="3.75" width="5.5" height="8.5" rx="1" fill="currentColor" />
    </svg>
  );
}

/** Content between top and bottom edges: vertical padding. */
export function PaddingYGlyph({ size = 15, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })}>
      <path d="M3 2.5h10M3 13.5h10" {...STROKE} strokeWidth={1.3} />
      <rect x="3.75" y="5.25" width="8.5" height="5.5" rx="1" fill="currentColor" />
    </svg>
  );
}

/** Space squeezed between two items: the gap. */
export function GapGlyph({ size = 15, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })} {...STROKE} strokeWidth={1.3}>
      <path d="M3 3q5 3.5 10 0M3 13q5-3.5 10 0" />
      <path d="M5.5 8h5" strokeWidth={1.8} />
    </svg>
  );
}

/** Two overlapping links: the fill is tied to a token. */
export function LinkedGlyph({ size = 16, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props })} {...STROKE} strokeWidth={1.2}>
      <rect x="1.75" y="3.25" width="8.5" height="5.5" rx="2.75" />
      <rect x="5.75" y="7.25" width="8.5" height="5.5" rx="2.75" />
    </svg>
  );
}

/** A plain disc, for solid fills. */
export function SolidFillGlyph({ size = 14, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props }, "0 0 14 14")}>
      <circle cx="7" cy="7" r="5.5" fill="currentColor" />
    </svg>
  );
}

/** A disc shading from one side to the other, for linear gradients. */
export function LinearFillGlyph({ size = 14, ...props }: GlyphProps) {
  const id = useGradientId();
  return (
    <svg {...frame({ size, ...props }, "0 0 14 14")}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <circle cx="7" cy="7" r="5.5" fill={`url(#${id})`} />
    </svg>
  );
}

/** A disc darker at its centre, for radial gradients. */
export function RadialFillGlyph({ size = 14, ...props }: GlyphProps) {
  const id = useGradientId();
  return (
    <svg {...frame({ size, ...props }, "0 0 14 14")}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="1" stopColor="currentColor" />
        </radialGradient>
      </defs>
      <circle cx="7" cy="7" r="5.5" fill={`url(#${id})`} />
    </svg>
  );
}

/** A ring around a small picture, for image fills. */
export function ImageFillGlyph({ size = 14, ...props }: GlyphProps) {
  return (
    <svg {...frame({ size, ...props }, "0 0 14 14")} {...STROKE} strokeWidth={1.1}>
      <circle cx="7" cy="7" r="5.5" />
      <rect x="4.5" y="5" width="5" height="4" rx="1" />
      <path d="m4.75 8.5 1.6-1.5 1.4 1.2.9-.8 1 .9" strokeWidth={0.9} />
    </svg>
  );
}
