"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Brush, Type, Trash2, Eraser, FilePlus, History,
  Paintbrush, MousePointerClick, Scissors, Layers, Undo2,
} from "lucide-react";
import type { HistoryEntry } from "@/hooks/useCanvasStore";

interface HistoryPanelProps {
  history: HistoryEntry[];
  onJump: (entryId: string) => void;
  onUndo: () => void;
}

const ICONS: Record<string, typeof Brush> = {
  brush: Brush,
  type: Type,
  "trash-2": Trash2,
  eraser: Eraser,
  "file-plus": FilePlus,
  "mouse-pointer-click": MousePointerClick,
  scissors: Scissors,
  layers: Layers,
};

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function HistoryPanel({ history, onJump, onUndo }: HistoryPanelProps) {
  const reversed = [...history].reverse(); // most recent first

  return (
    <div className="ps-panel-section">
      <div className="ps-panel-head">
        <span><History size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />History</span>
        <button
          type="button"
          className="ps-hist-undo"
          onClick={onUndo}
          disabled={history.length === 0}
          title="Undo last action (Ctrl+Z)"
        >
          <Undo2 size={10} /> Undo
        </button>
      </div>
      <div className="ps-hist-list">
        {history.length === 0 && (
          <div className="ps-hist-empty">
            <Paintbrush size={22} />
            <p>No actions yet</p>
            <span>Paint or add text to start your history</span>
          </div>
        )}
        <AnimatePresence initial={false}>
          {reversed.map((entry, idx) => {
            const Icon = ICONS[entry.icon] ?? MousePointerClick;
            const isLatest = idx === 0;
            return (
              <motion.button
                type="button"
                key={entry.id}
                className={`ps-hist-row ${isLatest ? "latest" : ""}`}
                onClick={() => onJump(entry.id)}
                title={`Rewind to before: ${entry.label}`}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, x: 10, height: 0 }}
                transition={{ duration: 0.18 }}
                whileHover={{ x: 2 }}
              >
                <span className="ps-hist-icon">
                  <Icon size={12} />
                </span>
                <span className="ps-hist-name">{entry.label}</span>
                <span className="ps-hist-time">{timeAgo(entry.ts)}</span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
      {history.length > 0 && (
        <div className="ps-hist-footer">
          {history.length} action{history.length === 1 ? "" : "s"} · click to rewind
        </div>
      )}
    </div>
  );
}
