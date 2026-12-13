"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  MousePointer2,
  ZoomIn,
  Brush,
  Type,
  Eraser,
  Pipette,
  Hand,
  SquareDashed,
  Keyboard,
  Moon,
  Sun,
  Undo2,
  Palette,
  RotateCcw,
  Minus,
  Plus,
  CornerDownLeft,
  SlidersHorizontal,
  Clock,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  desc: string;
  icon: LucideIcon;
  group: "tools" | "canvas" | "workspace";
}

const SHORTCUTS: ShortcutItem[] = [
  // Tools
  { keys: ["V"], desc: "Move tool", icon: MousePointer2, group: "tools" },
  { keys: ["M"], desc: "Rectangular Marquee", icon: SquareDashed, group: "tools" },
  { keys: ["I"], desc: "Eyedropper (sample color)", icon: Pipette, group: "tools" },
  { keys: ["B"], desc: "Brush tool", icon: Brush, group: "tools" },
  { keys: ["E"], desc: "Eraser tool", icon: Eraser, group: "tools" },
  { keys: ["T"], desc: "Type tool", icon: Type, group: "tools" },
  { keys: ["Z"], desc: "Zoom tool", icon: ZoomIn, group: "tools" },
  { keys: ["H"], desc: "Hand tool", icon: Hand, group: "tools" },
  // Canvas / brush
  { keys: ["["], desc: "Decrease brush size", icon: Minus, group: "canvas" },
  { keys: ["]"], desc: "Increase brush size", icon: Plus, group: "canvas" },
  { keys: ["Alt", "Click"], desc: "Zoom out (with Zoom tool)", icon: ZoomIn, group: "canvas" },
  { keys: ["Double-click"], desc: "Edit a text layer", icon: CornerDownLeft, group: "canvas" },
  // Workspace
  { keys: ["Ctrl", "M"], desc: "Toggle Designer ↔ Pharmacist", icon: Palette, group: "workspace" },
  { keys: ["Ctrl", "D"], desc: "Toggle dark / light mode", icon: Moon, group: "workspace" },
  { keys: ["Ctrl", "Z"], desc: "Undo last paint / text", icon: Undo2, group: "workspace" },
  { keys: ["Ctrl", "+"], desc: "Zoom in", icon: Plus, group: "workspace" },
  { keys: ["Ctrl", "-"], desc: "Zoom out", icon: Minus, group: "workspace" },
  { keys: ["Ctrl", "0"], desc: "Reset zoom to 100%", icon: RotateCcw, group: "workspace" },
  { keys: ["Ctrl", "U"], desc: "Open Adjustments panel", icon: SlidersHorizontal, group: "workspace" },
  { keys: ["Ctrl", "H"], desc: "Open History panel", icon: Clock, group: "workspace" },
  { keys: ["Ctrl", "R"], desc: "Rotate canvas 90°", icon: RotateCcw, group: "workspace" },
  { keys: ["?"], desc: "Toggle this help panel", icon: Keyboard, group: "workspace" },
];

const GROUPS: { id: ShortcutItem["group"]; label: string; icon: LucideIcon }[] = [
  { id: "tools", label: "Tools", icon: MousePointer2 },
  { id: "canvas", label: "Canvas", icon: Brush },
  { id: "workspace", label: "Workspace", icon: Palette },
];

export function HelpModal({ open, onClose }: HelpModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ps-help-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="ps-help-modal"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Keyboard shortcuts"
          >
            <div className="ps-help-header">
              <div className="ps-help-title">
                <Keyboard size={16} />
                <span>Keyboard Shortcuts</span>
              </div>
              <button
                className="ps-help-close"
                onClick={onClose}
                aria-label="Close help"
              >
                <X size={14} />
              </button>
            </div>
            <div className="ps-help-body">
              {GROUPS.map((g) => {
                const items = SHORTCUTS.filter((s) => s.group === g.id);
                const GIcon = g.icon;
                return (
                  <div key={g.id} className="ps-help-group">
                    <div className="ps-help-group-head">
                      <GIcon size={12} />
                      <span>{g.label}</span>
                    </div>
                    <div className="ps-help-list">
                      {items.map((s) => {
                        const SIcon = s.icon;
                        const isSun = s.desc.includes("light");
                        return (
                          <div key={s.desc} className="ps-help-row">
                            <div className="ps-help-row-label">
                              <span className="ps-help-row-icon">
                                {isSun ? <Sun size={12} /> : <SIcon size={12} />}
                              </span>
                              <span>{s.desc}</span>
                            </div>
                            <div className="ps-help-keys">
                              {s.keys.map((k, i) => (
                                <kbd key={i} className="ps-help-key">
                                  {k}
                                </kbd>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="ps-help-footer">
              <Sun size={11} />
              <span>Tip: try the Eyedropper on a paint stroke to sample its color</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
