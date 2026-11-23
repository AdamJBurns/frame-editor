import { useSyncExternalStore } from "react";

export type Shortcut = { mod?: boolean; shift?: boolean; key: string };

const subscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

/** Writes shortcuts the platform's way: "⇧⌘Z" on Apple devices, "Ctrl+Shift+Z" elsewhere. */
export function useShortcutLabel() {
  const apple = useSyncExternalStore(subscribe, isApple, () => false);
  return ({ mod, shift, key }: Shortcut) =>
    apple
      ? `${shift ? "⇧" : ""}${mod ? "⌘" : ""}${key}`
      : [mod && "Ctrl", shift && "Shift", key].filter(Boolean).join("+");
}
