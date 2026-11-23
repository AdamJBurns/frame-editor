/** Channels 0–255. */
export type Rgb = { r: number; g: number; b: number };
/** Hue 0–360; saturation and value 0–1. */
export type Hsv = { h: number; s: number; v: number };
/** Hue 0–360; saturation and lightness 0–1. */
export type Hsl = { h: number; s: number; l: number };
/** The picker's colour, alpha 0–1. Unlike RGB it keeps a hue for greys and black. */
export type Hsva = Hsv & { a: number };

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * clamp(Math.min(k, 4 - k), 0, 1)) * 255);
  };
  return { r: channel(5), g: channel(3), b: channel(1) };
}

/** `hue` is kept for colours without one (greys), so the hue slider doesn't jump. */
export function rgbToHsv({ r, g, b }: Rgb, hue = 0): Hsv {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const range = max - Math.min(rn, gn, bn);
  let h = hue;
  if (range > 0) {
    if (max === rn) h = 60 * (((gn - bn) / range + 6) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / range + 2);
    else h = 60 * ((rn - gn) / range + 4);
  }
  return { h, s: max === 0 ? 0 : range / max, v: max };
}

export function hsvToHsl({ h, s, v }: Hsv): Hsl {
  const l = v * (1 - s / 2);
  return { h, s: l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l), l };
}

export function hslToHsv({ h, s, l }: Hsl): Hsv {
  const v = l + s * Math.min(l, 1 - l);
  return { h, s: v === 0 ? 0 : 2 * (1 - l / v), v };
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Reads `#1e1e1e`, `1E1E1E` or the short `#222`. */
export function parseHex(input: string): Rgb | null {
  const match = HEX.exec(input.trim());
  if (!match) return null;
  const digits = match[1].length === 3 ? [...match[1]].map((d) => d + d).join("") : match[1];
  const n = parseInt(digits, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** A colour from hex, fully opaque. Throws on bad input, so use it for constants. */
export function hexToHsva(hex: string, a = 1): Hsva {
  const rgb = parseHex(hex);
  if (!rgb) throw new Error(`Invalid hex colour: ${hex}`);
  return { ...rgbToHsv(rgb), a };
}

export function toCss(color: Hsva): string {
  const { r, g, b } = hsvToRgb(color);
  return color.a >= 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${round(color.a, 3)})`;
}

/** The fully saturated colour for a hue. */
export const hueToCss = (h: number) => `hsl(${round(h, 2)} 100% 50%)`;

export const sameColor = (a: Hsva, b: Hsva) =>
  a.h === b.h && a.s === b.s && a.v === b.v && a.a === b.a;

/** The colour `t` (0–1) of the way from `a` to `b`, as a gradient between them shows it. */
export function mixColors(a: Hsva, b: Hsva, t: number): Hsva {
  const lerp = (x: number, y: number) => x + (y - x) * t;
  const [ra, rb] = [hsvToRgb(a), hsvToRgb(b)];
  const rgb = {
    r: Math.round(lerp(ra.r, rb.r)),
    g: Math.round(lerp(ra.g, rb.g)),
    b: Math.round(lerp(ra.b, rb.b)),
  };
  return { ...rgbToHsv(rgb, lerp(a.h, b.h)), a: lerp(a.a, b.a) };
}

export function round(n: number, places = 0) {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}
