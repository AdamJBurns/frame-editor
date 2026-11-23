"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, ChevronIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";

/** Triggers must set `id={triggerId}`: the menu is named after its trigger. */
type TriggerProps = { open: boolean; toggle: () => void; menuId: string; triggerId: string };

type DropdownProps = {
  trigger: (props: TriggerProps) => ReactNode;
  children: (close: () => void) => ReactNode;
  className?: string;
};

/** Space between the trigger and its menu. */
const GAP = 6;
/** The closest the menu comes to the window's edges. */
const EDGE = 8;

const ITEM_SELECTOR = '[role^="menuitem"]:not(:disabled)';

/**
 * Puts the menu under its trigger, or over it when there's more room above, inside the
 * window. Menus sit in the top layer, so these are window coordinates.
 */
function placeMenu(menu: HTMLElement, anchor: DOMRect) {
  menu.style.minWidth = `${anchor.width}px`;
  menu.style.maxHeight = "";
  const { offsetWidth: width, offsetHeight: height } = menu;
  const below = window.innerHeight - anchor.bottom - GAP - EDGE;
  const above = anchor.top - GAP - EDGE;
  const down = height <= below || below >= above;
  const room = Math.max(down ? below : above, 0);
  if (height > room) menu.style.maxHeight = `${room}px`;
  const left = Math.max(EDGE, Math.min(anchor.left, window.innerWidth - EDGE - width));
  menu.style.left = `${left}px`;
  menu.style.top = `${down ? anchor.bottom + GAP : anchor.top - GAP - Math.min(height, room)}px`;
  menu.style.transformOrigin = down ? "top left" : "bottom left";
}

/**
 * A menu that grows out of its trigger and floats over everything else on the page.
 * Arrow keys move between items; Escape returns to the trigger.
 */
export function Dropdown({ trigger, children, className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const triggerId = `${menuId}-trigger`;

  const close = () => setOpen(false);

  // The top layer is above every stacking context and outside every clipping ancestor.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const menu = menuRef.current;
    if (!open || !root || !menu) return;
    if (!menu.matches(":popover-open")) menu.showPopover();
    const place = () => placeMenu(menu, root.getBoundingClientRect());
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    const menu = menuRef.current;
    // Capture phase, so presses that something else stops still close it.
    const onPointerDown = (e: PointerEvent) => {
      if (!root?.contains(e.target as Node)) setOpen(false);
    };
    const frame = requestAnimationFrame(() => {
      const items = menu?.querySelectorAll<HTMLElement>(ITEM_SELECTOR);
      const checked = menu?.querySelector<HTMLElement>('[aria-checked="true"]');
      (checked ?? items?.[0])?.focus({ preventScroll: true });
    });
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown, true);
      // Closing from inside the menu hands focus back to the trigger.
      if (menu?.contains(document.activeElement)) document.getElementById(triggerId)?.focus();
    };
  }, [open, triggerId]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();
    switch (e.key) {
      case "ArrowDown":
        focusAt(index + 1);
        break;
      case "ArrowUp":
        focusAt(index <= 0 ? items.length - 1 : index - 1);
        break;
      case "Home":
        focusAt(0);
        break;
      case "End":
        focusAt(items.length - 1);
        break;
      case "Escape":
        close();
        break;
      case "Tab":
        setOpen(false);
        return;
      default:
        return;
    }
    // Handled here, so Escape doesn't also close the popover around the menu.
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={rootRef} className={className}>
      {trigger({ open, toggle: () => setOpen((o) => !o), menuId, triggerId })}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            ref={menuRef}
            id={menuId}
            popover="manual"
            role="menu"
            aria-labelledby={triggerId}
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, transform: "scale(0.96)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{
              opacity: 0,
              transform: "scale(0.96)",
              transition: { duration: 0.12, ease: EASE_OUT },
            }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="fixed inset-auto m-0 scrollbar-subtle overflow-y-auto overscroll-contain rounded-[10px] border border-raised bg-field p-1 text-fg shadow-menu"
          >
            {children(close)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type MenuItemProps = {
  children: ReactNode;
  onSelect: () => void;
  checked?: boolean;
  disabled?: boolean;
};

export function MenuItem({ children, onSelect, checked, disabled }: MenuItemProps) {
  const checkable = checked !== undefined;
  return (
    <button
      type="button"
      role={checkable ? "menuitemradio" : "menuitem"}
      aria-checked={checkable ? checked : undefined}
      onClick={onSelect}
      disabled={disabled}
      className="flex h-7 w-full items-center gap-2 rounded-[6px] px-2 text-left whitespace-nowrap text-fg transition-colors duration-100 hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent"
    >
      <span className="flex-1">{children}</span>
      {checkable && <CheckIcon className={cn("shrink-0 text-soft", !checked && "invisible")} />}
    </button>
  );
}

/** Caret that flips while its menu is open. */
export function MenuCaret({
  open,
  size,
  className,
}: {
  open: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <ChevronIcon
      size={size}
      className={cn(
        "shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none",
        open && "rotate-180",
        className,
      )}
    />
  );
}
