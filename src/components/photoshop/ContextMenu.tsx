"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SquareDashedMousePointer, Scissors, Copy, ClipboardPaste,
  Trash2, Maximize2, PaintBucket, SlidersHorizontal, RotateCw, X,
} from "lucide-react";

interface ContextMenuProps {
  open: boolean;
  x: number;
  y: number;
  onClose: () => void;
  onAction: (action: string) => void;
}

interface MenuItem {
  label: string;
  icon: typeof SquareDashedMousePointer;
  shortcut?: string;
  action: string;
  danger?: boolean;
}
interface MenuDivider {
  divider: true;
}

const ITEMS: (MenuItem | MenuDivider)[] = [
  { label: "Deselect",        icon: SquareDashedMousePointer, shortcut: "⌘D", action: "Deselect" },
  { label: "Free Transform",  icon: Maximize2,                 shortcut: "⌘T", action: "Free Transform" },
  { divider: true },
  { label: "Cut",             icon: Scissors,                  shortcut: "⌘X", action: "Cut" },
  { label: "Copy",            icon: Copy,                      shortcut: "⌘C", action: "Copy" },
  { label: "Paste",           icon: ClipboardPaste,            shortcut: "⌘V", action: "Paste" },
  { divider: true },
  { label: "Fill…",           icon: PaintBucket,               action: "Fill" },
  { label: "Adjustments…",    icon: SlidersHorizontal,         action: "Adjustments" },
  { label: "Rotate Canvas",   icon: RotateCw,                  action: "Rotate Canvas" },
  { divider: true },
  { label: "Clear",           icon: Trash2,                    action: "Clear", danger: true },
];

export function ContextMenu({ open, x, y, onClose, onAction }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    // Close on scroll/resize so the menu doesn't float
    const onCloseEv = () => onClose();
    window.addEventListener("scroll", onCloseEv, true);
    window.addEventListener("resize", onCloseEv);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
      window.removeEventListener("scroll", onCloseEv, true);
      window.removeEventListener("resize", onCloseEv);
    };
  }, [open, onClose]);

  // Clamp position so the menu stays within viewport
  const W = 220;
  const H = 380;
  const left = Math.min(x, window.innerWidth - W - 8);
  const top = Math.min(y, window.innerHeight - H - 8);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          className="ps-context-menu"
          style={{ left, top }}
          initial={{ opacity: 0, scale: 0.92, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -2 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
          role="menu"
        >
          <button
            type="button"
            className="ps-context-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={12} />
          </button>
          {ITEMS.map((it, i) => {
            if ("divider" in it) {
              return <div key={`d-${i}`} className="ps-context-divider" />;
            }
            const Icon = it.icon;
            return (
              <button
                key={it.label}
                type="button"
                className={`ps-context-item ${it.danger ? "danger" : ""}`}
                role="menuitem"
                onClick={() => {
                  onAction(it.action);
                  onClose();
                }}
              >
                <span className="ps-context-icon"><Icon size={12} /></span>
                <span className="ps-context-label">{it.label}</span>
                {it.shortcut && <span className="ps-context-shortcut">{it.shortcut}</span>}
              </button>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
