"use client";

import {
  Move,
  ZoomIn,
  Brush,
  Type as TypeIcon,
  Square,
  Pipette,
  Eraser,
  Hand,
  ArrowUpDown,
} from "lucide-react";
import type { ToolId } from "@/hooks/useTool";

interface ToolbarProps {
  activeTool: ToolId;
  onSelect: (id: ToolId) => void;
  brushColor: string;
  onCycleBrushColor: () => void;
}

interface ToolDef {
  id: ToolId;
  icon: typeof Move;
  label: string;
  shortcut: string;
}

const TOOLS: ToolDef[] = [
  { id: "move", icon: Move, label: "Move Tool", shortcut: "V" },
  { id: "marquee", icon: Square, label: "Rectangular Marquee", shortcut: "M" },
  { id: "eyedropper", icon: Pipette, label: "Eyedropper", shortcut: "I" },
  { id: "brush", icon: Brush, label: "Brush Tool", shortcut: "B" },
  { id: "eraser", icon: Eraser, label: "Eraser Tool", shortcut: "E" },
  { id: "text", icon: TypeIcon, label: "Type Tool", shortcut: "T" },
  { id: "zoom", icon: ZoomIn, label: "Zoom Tool", shortcut: "Z" },
  { id: "hand", icon: Hand, label: "Hand Tool", shortcut: "H" },
  { id: "scroll", icon: ArrowUpDown, label: "Scroll Tool", shortcut: "S" },
];

// Indexes (within TOOLS) AFTER which a divider is rendered.
// Tools: 0 move, 1 marquee, 2 eyedropper, | 3 brush, 4 eraser, 5 text, | 6 zoom, 7 hand, 8 scroll
const DIVIDER_AFTER = new Set([0, 2, 5, 8]);

export function Toolbar({ activeTool, onSelect, brushColor, onCycleBrushColor }: ToolbarProps) {
  return (
    <div className="ps-toolbar">
      {TOOLS.map((t, i) => (
        <div key={t.id} className="ps-tool-slot">
          <div
            className={`ps-tool-btn ${activeTool === t.id ? "active" : ""}`}
            onClick={() => onSelect(t.id)}
            role="button"
            tabIndex={0}
            title={`${t.label} (${t.shortcut})`}
          >
            <t.icon size={17} />
            <span className="ps-tool-shortcut">{t.shortcut}</span>
            <span className="ps-tip">
              {t.label}
              <span className="key">{t.shortcut}</span>
            </span>
          </div>
          {DIVIDER_AFTER.has(i) && (
            <div className="ps-tool-divider" />
          )}
        </div>
      ))}

      {/* Foreground / background color swatch — sits directly under the tools */}
      <button
        type="button"
        className="ps-tool-swatch-wrap"
        title="Foreground / Background color (click to cycle brush color)"
        onClick={onCycleBrushColor}
        aria-label="Foreground and background color"
      >
        <span className="ps-tool-swatch-bg" style={{ background: "#ffffff" }} />
        <span className="ps-tool-swatch-fg" style={{ background: brushColor }} />
      </button>
    </div>
  );
}
