import { mixColors, sameColor, type Hsva } from "@/lib/color";
import type { Box } from "@/lib/geometry";
import { findToken, solidColor } from "./fill";
import { frameBox } from "./placement";
import type {
  ColorToken,
  Doc,
  Fill,
  FillType,
  Frame,
  GradientStop,
  Layout,
  OptionalGroup,
} from "./types";

/** `target` itself when the patch changes nothing, so no-op edits record no undo step. */
function patched<T extends object>(target: T, patch: Partial<T>): T {
  const keys = Object.keys(patch) as Array<keyof T>;
  return keys.every((k) => Object.is(target[k], patch[k])) ? target : { ...target, ...patch };
}

export function updateFrame(doc: Doc, patch: Partial<Frame>): Doc {
  const frame = patched(doc.frame, patch);
  return frame === doc.frame ? doc : { ...doc, frame };
}

export function updateLayout(doc: Doc, patch: Partial<Layout>): Doc {
  const layout = patched(doc.frame.layout, patch);
  return layout === doc.frame.layout ? doc : updateFrame(doc, { layout });
}

/** Same for the nested settings objects: transform, effect and overlay. */
export function updateGroup<K extends "transform" | "effect" | "overlay">(
  doc: Doc,
  key: K,
  patch: Partial<Frame[K]>,
): Doc {
  const group = patched(doc.frame[key], patch);
  return group === doc.frame[key] ? doc : updateFrame(doc, { [key]: group });
}

/** Adds or removes an optional group. Its settings are kept for when it comes back. */
export function setGroupEnabled(doc: Doc, key: OptionalGroup, enabled: boolean): Doc {
  const current = doc.frame.enabled;
  return current[key] === enabled
    ? doc
    : updateFrame(doc, { enabled: { ...current, [key]: enabled } });
}

/** Moves or resizes the frame to `box`. An axis it's moved along lets go of its alignment. */
export function placeFrame(doc: Doc, box: Box): Doc {
  const { frame } = doc;
  const current = frameBox(frame, doc.page);
  const movedX = box.x !== current.x || box.width !== current.width;
  const movedY = box.y !== current.y || box.height !== current.height;
  return updateFrame(doc, {
    ...box,
    alignX: movedX ? null : frame.alignX,
    alignY: movedY ? null : frame.alignY,
  });
}

function updateFill(doc: Doc, patch: Partial<Fill>): Doc {
  const fill = patched(doc.frame.fill, patch);
  return fill === doc.frame.fill ? doc : updateFrame(doc, { fill });
}

/** The id the next added stop will get. */
export const nextStopId = (doc: Doc, after = 0) => `stop-${doc.nextId + after}`;

/** A gradient's first stops fade the solid colour out, so switching keeps the look. */
export function setFillType(doc: Doc, type: FillType): Doc {
  const { fill } = doc.frame;
  if (fill.type === type) return doc;
  const needsStops = (type === "linear" || type === "radial") && fill.stops.length < 2;
  if (!needsStops) return updateFill(doc, { type });
  const color = solidColor(doc);
  return {
    ...updateFill(doc, {
      type,
      stops: [
        { id: nextStopId(doc), offset: 0, color },
        { id: nextStopId(doc, 1), offset: 1, color: { ...color, a: 0 } },
      ],
    }),
    nextId: doc.nextId + 2,
  };
}

/** Sets the solid colour, which detaches the fill from its token. */
export function setSolidColor(doc: Doc, color: Hsva): Doc {
  const { fill } = doc.frame;
  if (!fill.tokenId && sameColor(fill.color, color)) return doc;
  return updateFill(doc, { color, tokenId: null });
}

export function linkToken(doc: Doc, tokenId: string): Doc {
  const token = findToken(doc, tokenId);
  if (!token || doc.frame.fill.tokenId === tokenId) return doc;
  return updateFill(doc, { tokenId, color: token.color });
}

/** Unlinks the fill, keeping the token's colour as its own. */
export function detachToken(doc: Doc): Doc {
  return doc.frame.fill.tokenId ? updateFill(doc, { color: solidColor(doc), tokenId: null }) : doc;
}

export function updateToken(
  doc: Doc,
  tokenId: string,
  patch: Partial<Pick<ColorToken, "name" | "color">>,
): Doc {
  const token = findToken(doc, tokenId);
  if (!token) return doc;
  const unchanged =
    (patch.name === undefined || patch.name === token.name) &&
    (patch.color === undefined || sameColor(patch.color, token.color));
  if (unchanged) return doc;
  return {
    ...doc,
    tokenGroups: doc.tokenGroups.map((group) => ({
      ...group,
      tokens: group.tokens.map((t) => (t.id === tokenId ? { ...t, ...patch } : t)),
    })),
  };
}

function updateStop(doc: Doc, stopId: string, patch: Partial<GradientStop>): Doc {
  const { stops } = doc.frame.fill;
  const stop = stops.find((s) => s.id === stopId);
  if (!stop) return doc;
  const next = patched(stop, patch);
  return next === stop
    ? doc
    : updateFill(doc, { stops: stops.map((s) => (s === stop ? next : s)) });
}

export function setStopColor(doc: Doc, stopId: string, color: Hsva): Doc {
  const stop = doc.frame.fill.stops.find((s) => s.id === stopId);
  return stop && !sameColor(stop.color, color) ? updateStop(doc, stopId, { color }) : doc;
}

const roundOffset = (offset: number) => Math.round(offset * 1000) / 1000;

export const moveStop = (doc: Doc, stopId: string, offset: number) =>
  updateStop(doc, stopId, { offset: roundOffset(offset) });

/** Adds a stop at `offset`, coloured as the gradient already is there. */
export function addStop(doc: Doc, offset: number): Doc {
  const stop: GradientStop = {
    id: nextStopId(doc),
    offset: roundOffset(offset),
    color: colorAt(doc.frame.fill.stops, offset),
  };
  return { ...updateFill(doc, { stops: [...doc.frame.fill.stops, stop] }), nextId: doc.nextId + 1 };
}

/** Gradients keep at least two stops. */
export function removeStop(doc: Doc, stopId: string): Doc {
  const { stops } = doc.frame.fill;
  if (stops.length <= 2) return doc;
  return updateFill(doc, { stops: stops.filter((s) => s.id !== stopId) });
}

export const setFillImage = (doc: Doc, image: Fill["image"]) => updateFill(doc, { image });
export const setGradientAngle = (doc: Doc, angle: number) =>
  updateFill(doc, { angle: ((angle % 360) + 360) % 360 });

function colorAt(stops: GradientStop[], offset: number): Hsva {
  const sorted = [...stops].sort((a, b) => a.offset - b.offset);
  const after = sorted.findIndex((s) => s.offset >= offset);
  if (after === -1) return sorted[sorted.length - 1].color;
  if (after === 0) return sorted[0].color;
  const a = sorted[after - 1];
  const b = sorted[after];
  return mixColors(a.color, b.color, (offset - a.offset) / (b.offset - a.offset || 1));
}
