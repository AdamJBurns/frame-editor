import { cn } from "@/lib/cn";

/** A colour, gradient or image chip. The checkerboard shows through transparency. */
export function Swatch({ background, className }: { background: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative block shrink-0 overflow-hidden bg-checker", className)}
    >
      <span className="absolute inset-0" style={{ background }} />
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]" />
    </span>
  );
}
