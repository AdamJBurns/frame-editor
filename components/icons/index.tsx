import {
  ArrowClockwiseIcon,
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  ArrowsOutLineHorizontalIcon,
  ArrowsOutSimpleIcon,
  BrowserIcon,
  CaretDownIcon,
  CheckIcon as PhosphorCheck,
  ColumnsIcon as PhosphorColumns,
  CursorIcon as PhosphorCursor,
  DropHalfIcon,
  EyedropperIcon as PhosphorEyedropper,
  FrameCornersIcon,
  HashIcon,
  ImageIcon as PhosphorImage,
  MagnifyingGlassIcon,
  MinusIcon,
  ParallelogramIcon,
  PlayIcon as PhosphorPlay,
  PlusIcon,
  RectangleIcon,
  RowsIcon as PhosphorRows,
  SquareIcon,
  SunIcon,
  TrashIcon as PhosphorTrash,
  XIcon,
  type Icon,
  type IconWeight,
} from "@phosphor-icons/react";

// The app's icon set: Phosphor Icons (MIT) at the design's sizes, plus a few glyphs drawn here.

export {
  BarsXGlyph,
  BarsYGlyph,
  type BarsAlign,
  type GlyphProps,
  GapGlyph,
  GridGlyph,
  ImageFillGlyph,
  LinearFillGlyph,
  LinkedGlyph,
  PaddingXGlyph,
  PaddingYGlyph,
  PlusMinusGlyph,
  RadialFillGlyph,
  SolidFillGlyph,
  StackGlyph,
} from "./glyphs";

type AppIconProps = { size?: number; className?: string };

function fromPhosphor(Glyph: Icon, defaultSize: number, weight: IconWeight = "regular") {
  return function AppIcon({ size = defaultSize, className }: AppIconProps) {
    return <Glyph size={size} weight={weight} className={className} aria-hidden />;
  };
}

// Menus and the popover
export const CloseIcon = fromPhosphor(XIcon, 18);
export const ChevronIcon = fromPhosphor(CaretDownIcon, 16);
export const CheckIcon = fromPhosphor(PhosphorCheck, 13, "bold");

// Field prefixes
export const OpacityIcon = fromPhosphor(SunIcon, 16);
export const RadiusIcon = fromPhosphor(SquareIcon, 16);
export const ColumnsIcon = fromPhosphor(PhosphorColumns, 15);
export const RowsIcon = fromPhosphor(PhosphorRows, 15);
export const RotateIcon = fromPhosphor(ArrowClockwiseIcon, 15);
export const ScaleIcon = fromPhosphor(ArrowsOutSimpleIcon, 15);
export const SkewIcon = fromPhosphor(ParallelogramIcon, 15);
export const BlurIcon = fromPhosphor(DropHalfIcon, 15);
export const SpreadIcon = fromPhosphor(ArrowsOutLineHorizontalIcon, 15);
export const CursorIcon = fromPhosphor(PhosphorCursor, 15);

// Fill popover
export const EyedropperIcon = fromPhosphor(PhosphorEyedropper, 18);
export const SearchIcon = fromPhosphor(MagnifyingGlassIcon, 18);
export const ImageIcon = fromPhosphor(PhosphorImage, 20);
export const TrashIcon = fromPhosphor(PhosphorTrash, 14);

// Editor chrome
export const LogoIcon = fromPhosphor(FrameCornersIcon, 14, "bold");
export const UndoIcon = fromPhosphor(ArrowUUpLeftIcon, 17);
export const RedoIcon = fromPhosphor(ArrowUUpRightIcon, 17);
export const ZoomOutIcon = fromPhosphor(MinusIcon, 15);
export const ZoomInIcon = fromPhosphor(PlusIcon, 15);
export const PlayIcon = fromPhosphor(PhosphorPlay, 12, "fill");

// Layers
export const PageIcon = fromPhosphor(BrowserIcon, 15);
export const FrameIcon = fromPhosphor(HashIcon, 15);
export const TileIcon = fromPhosphor(RectangleIcon, 15);
