"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chromeInsets } from "@/components/editor/chrome";
import { centerOf, fitCamera, stepZoom, zoomAt, type Camera } from "@/lib/camera";
import type { Size } from "@/lib/geometry";
import { useViewport } from "./use-viewport";

/**
 * Where the canvas looks. It fits the page into the space the panels leave until the user
 * pans or zooms. The preview fits the whole window, then hands the user's view back.
 */
export function useCamera(page: Size, preview: boolean) {
  const viewport = useViewport();
  const [manual, setManual] = useState<Camera | null>(null);
  const [beforePreview, setBeforePreview] = useState<Camera | null>(null);
  // Only entering and leaving the preview glide; everything else follows the pointer.
  const [gliding, setGliding] = useState(false);

  const [wasPreview, setWasPreview] = useState(preview);
  if (preview !== wasPreview) {
    setWasPreview(preview);
    setGliding(true);
    setBeforePreview(preview ? manual : null);
    setManual(preview ? null : beforePreview);
  }

  const camera =
    manual ?? (viewport ? fitCamera(page, viewport, chromeInsets(viewport, preview)) : null);

  const latest = useRef(camera);
  useEffect(() => {
    latest.current = camera;
  });

  const change = useCallback((update: (camera: Camera) => Camera) => {
    setGliding(false);
    setManual((current) => {
      const base = current ?? latest.current;
      return base ? update(base) : current;
    });
  }, []);

  /** Zooms about the middle of the free space, as the toolbar and keyboard do. */
  const zoomTo = useCallback(
    (zoom: number) => {
      if (!viewport) return;
      const middle = centerOf(viewport, chromeInsets(viewport, preview));
      change((c) => zoomAt(c, middle, zoom));
    },
    [viewport, preview, change],
  );

  const zoomBy = useCallback(
    (direction: 1 | -1) => {
      if (latest.current) zoomTo(stepZoom(latest.current.zoom, direction));
    },
    [zoomTo],
  );

  const fit = useCallback(() => {
    setGliding(false);
    setManual(null);
  }, []);

  const settle = useCallback(() => setGliding(false), []);

  return { camera, gliding, change, zoomTo, zoomBy, fit, settle };
}

export type CameraControls = ReturnType<typeof useCamera>;
