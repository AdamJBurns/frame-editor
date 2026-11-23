"use client";

import { useCallback, useState } from "react";
import type { Hsva } from "@/lib/color";
import {
  INITIAL_DOC,
  addStop,
  detachToken,
  findToken,
  frameBox,
  linkToken,
  moveStop,
  nextStopId,
  placeFrame,
  removeStop,
  setFillImage,
  setFillType,
  setGradientAngle,
  setGroupEnabled,
  setSolidColor,
  setStopColor,
  solidColor,
  sortedStops,
  updateFrame,
  updateGroup,
  updateLayout,
  updateToken,
  type Doc,
  type Fill,
  type FillType,
  type Frame,
  type GradientStop,
  type Layout,
  type OptionalGroup,
} from "@/lib/frame";
import type { Box } from "@/lib/geometry";
import { useHistory } from "@/lib/use-history";

type GroupKey = "transform" | "effect" | "overlay";

export const isGradient = (fill: Fill) => fill.type === "linear" || fill.type === "radial";

/** The stop the picker edits: the selected one, else the first along the gradient. */
function activeStop(fill: Fill, stopId: string | null): GradientStop | null {
  return fill.stops.find((s) => s.id === stopId) ?? sortedStops(fill.stops)[0] ?? null;
}

export type FrameEditor = ReturnType<typeof useFrameEditor>;

/** The frame being edited: document, history, picker state and every command the UI runs. */
export function useFrameEditor() {
  const history = useHistory<Doc>(INITIAL_DOC);
  const { present: doc, set } = history;
  const [fillOpen, setFillOpen] = useState(true);
  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [stopId, setStopId] = useState<string | null>(null);

  const { fill } = doc.frame;
  const token = fill.tokenId ? (findToken(doc, fill.tokenId) ?? null) : null;
  const editingToken = editingTokenId ? (findToken(doc, editingTokenId) ?? null) : null;
  const stop = isGradient(fill) ? activeStop(fill, stopId) : null;
  // What the picker edits: a token being edited, else the selected stop, else the solid colour.
  const pickerColor = editingToken?.color ?? stop?.color ?? solidColor(doc);

  const changeFrame = useCallback(
    (patch: Partial<Frame>, merge?: string) => set((d) => updateFrame(d, patch), merge),
    [set],
  );

  const changeLayout = useCallback(
    (patch: Partial<Layout>, merge?: string) => set((d) => updateLayout(d, patch), merge),
    [set],
  );

  const changeGroup = useCallback(
    <K extends GroupKey>(key: K, patch: Partial<Frame[K]>, merge?: string) =>
      set((d) => updateGroup(d, key, patch), merge),
    [set],
  );

  const enableGroup = useCallback(
    (key: OptionalGroup, enabled: boolean) => set((d) => setGroupEnabled(d, key, enabled)),
    [set],
  );

  const place = useCallback(
    (box: Box, merge?: string) => set((d) => placeFrame(d, box), merge),
    [set],
  );

  /** Moves the frame by a few pixels; a run of nudges undoes in one go. */
  const nudge = useCallback(
    (dx: number, dy: number) =>
      set((d) => {
        const box = frameBox(d.frame, d.page);
        return placeFrame(d, { ...box, x: box.x + dx, y: box.y + dy });
      }, "nudge"),
    [set],
  );

  const changeFillType = useCallback(
    (type: FillType) => {
      setEditingTokenId(null);
      set((d) => setFillType(d, type));
    },
    [set],
  );

  const setPickerColor = useCallback(
    (color: Hsva, merge?: string) =>
      set((d) => {
        if (editingTokenId && findToken(d, editingTokenId)) {
          return updateToken(d, editingTokenId, { color });
        }
        if (isGradient(d.frame.fill)) {
          const target = activeStop(d.frame.fill, stopId);
          return target ? setStopColor(d, target.id, color) : d;
        }
        return setSolidColor(d, color);
      }, merge),
    [set, editingTokenId, stopId],
  );

  /** A solid fill links to the token; a gradient copies its colour into the selected stop. */
  const chooseToken = useCallback(
    (id: string) => {
      setEditingTokenId((current) => (current === id ? current : null));
      set((d) => {
        const chosen = findToken(d, id);
        if (!chosen) return d;
        if (!isGradient(d.frame.fill)) return linkToken(d, id);
        const target = activeStop(d.frame.fill, stopId);
        return target ? setStopColor(d, target.id, chosen.color) : d;
      });
    },
    [set, stopId],
  );

  const detach = useCallback(() => {
    setEditingTokenId(null);
    set(detachToken);
  }, [set]);

  const stopEditingToken = useCallback(() => setEditingTokenId(null), []);

  const renameToken = useCallback(
    (id: string, name: string) => set((d) => updateToken(d, id, { name })),
    [set],
  );

  const moveStopTo = useCallback(
    (id: string, offset: number, merge?: string) => set((d) => moveStop(d, id, offset), merge),
    [set],
  );

  /** Adds a stop, selects it and returns its id so a drag can carry on moving it. */
  const addStopAt = useCallback(
    (offset: number, merge?: string) => {
      const id = nextStopId(doc);
      set((d) => addStop(d, offset), merge);
      setStopId(id);
      return id;
    },
    [set, doc],
  );

  const deleteStop = useCallback((id: string) => set((d) => removeStop(d, id)), [set]);

  const changeAngle = useCallback(
    (angle: number, merge?: string) => set((d) => setGradientAngle(d, angle), merge),
    [set],
  );

  const changeImage = useCallback(
    (image: Fill["image"]) => set((d) => setFillImage(d, image)),
    [set],
  );

  const toggleFill = useCallback(() => setFillOpen((open) => !open), []);
  const closeFill = useCallback(() => {
    setFillOpen(false);
    setEditingTokenId(null);
  }, []);

  return {
    doc,
    frame: doc.frame,
    fill,
    token,
    editingToken,
    stop,
    pickerColor,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    undo: history.undo,
    redo: history.redo,
    changeFrame,
    changeLayout,
    changeGroup,
    enableGroup,
    place,
    nudge,
    fillOpen,
    toggleFill,
    closeFill,
    changeFillType,
    setPickerColor,
    chooseToken,
    detach,
    startEditingToken: setEditingTokenId,
    stopEditingToken,
    renameToken,
    selectStop: setStopId,
    moveStop: moveStopTo,
    addStop: addStopAt,
    removeStop: deleteStop,
    changeAngle,
    changeImage,
  };
}
