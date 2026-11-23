import {
  clamp,
  hslToHsv,
  hsvToHsl,
  hsvToRgb,
  parseHex,
  rgbToHsv,
  round,
  toHex,
  type Hsva,
} from "./convert";

export const COLOR_FORMATS = ["hex", "rgb", "hsl", "hsb"] as const;
export type ColorFormat = (typeof COLOR_FORMATS)[number];

const percent = (n: number) => `${round(n * 100)}%`;

/** The colour as the value field shows it, without alpha (that has its own field). */
export function formatColor(color: Hsva, format: ColorFormat): string {
  switch (format) {
    case "hex":
      return toHex(hsvToRgb(color));
    case "rgb": {
      const { r, g, b } = hsvToRgb(color);
      return `${r}, ${g}, ${b}`;
    }
    case "hsl": {
      const { h, s, l } = hsvToHsl(color);
      return `${round(h)}, ${percent(s)}, ${percent(l)}`;
    }
    case "hsb":
      return `${round(color.h)}, ${percent(color.s)}, ${percent(color.v)}`;
    default: {
      const unhandled: never = format;
      return unhandled;
    }
  }
}

const numbersIn = (input: string) => (input.match(/-?\d*\.?\d+/g) ?? []).map(Number);

/**
 * Reads what was typed into the value field, keeping the current alpha. A hex code is
 * accepted whatever the format, so pasting one always works. Null when it isn't a colour.
 */
export function parseColor(input: string, format: ColorFormat, current: Hsva): Hsva | null {
  const hex = parseHex(input);
  // "1E1E1E" has hex letters; "30, 30, 30" is three numbers in the current format.
  if (format === "hex" || (hex && /[#a-f]/i.test(input))) {
    return hex ? { ...rgbToHsv(hex, current.h), a: current.a } : null;
  }
  const [x, y, z, ...rest] = numbersIn(input);
  if (z === undefined || rest.length > 0) return null;
  switch (format) {
    case "rgb": {
      if ([x, y, z].some((c) => c < 0 || c > 255)) return null;
      return { ...rgbToHsv({ r: round(x), g: round(y), b: round(z) }, current.h), a: current.a };
    }
    case "hsl": {
      const hsv = hslToHsv({ h: wrapHue(x), s: clamp(y, 0, 100) / 100, l: clamp(z, 0, 100) / 100 });
      return { ...hsv, a: current.a };
    }
    case "hsb":
      return { h: wrapHue(x), s: clamp(y, 0, 100) / 100, v: clamp(z, 0, 100) / 100, a: current.a };
    default: {
      const unhandled: never = format;
      return unhandled;
    }
  }
}

const wrapHue = (h: number) => ((h % 360) + 360) % 360;
