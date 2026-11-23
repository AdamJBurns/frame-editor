import { useSyncExternalStore } from "react";
import type { Size } from "@/lib/geometry";

let snapshot: Size | null = null;

function read(): Size {
  const { innerWidth: width, innerHeight: height } = window;
  if (snapshot?.width !== width || snapshot.height !== height) snapshot = { width, height };
  return snapshot;
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** The window's size, or null while rendering on the server. */
export const useViewport = () => useSyncExternalStore(subscribe, read, () => null);
