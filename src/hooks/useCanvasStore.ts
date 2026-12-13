"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "ps-portfolio-canvas";

export interface PaintStroke {
  id: string;
  x: number; // artboard-relative coords (0-100 %)
  y: number;
  size: number;
  color: string;
  rotation: number;
  hardness?: number; // 0-100
  shape?: "round" | "square";
}

export interface TextLayer {
  id: string;
  x: number; // artboard-relative coords (0-100 %)
  y: number;
  text: string;
  color: string;
  size: number;
  bold?: boolean;
  italic?: boolean;
  align?: "left" | "center" | "right";
}

export interface HistoryEntry {
  id: string;
  label: string;       // human-readable action name (e.g. "Brush Stroke")
  icon: string;        // lucide icon name
  ts: number;          // timestamp
  strokes: PaintStroke[];
  texts: TextLayer[];
}

interface StoredCanvasData {
  strokes: PaintStroke[];
  texts: TextLayer[];
  pan: { x: number; y: number };
  ts: number;
}

/**
 * Holds the user-created paint splatters + text layers drawn on the canvas.
 * These persist across tool switches and are rendered as an overlay on the artboard.
 * Also keeps a named history list (max 20) for the History panel.
 * Canvas state (strokes, texts, pan) is auto-saved to localStorage and restored on mount.
 */
export function useCanvasStore() {
  const [strokes, setStrokes] = useState<PaintStroke[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: StoredCanvasData = JSON.parse(saved);
        if (Array.isArray(data.strokes)) return data.strokes;
      }
    } catch { /* ignore */ }
    return [];
  });

  const [texts, setTexts] = useState<TextLayer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: StoredCanvasData = JSON.parse(saved);
        if (Array.isArray(data.texts)) return data.texts;
      }
    } catch { /* ignore */ }
    return [];
  });

  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const [pan, setPan] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data: StoredCanvasData = JSON.parse(saved);
        if (data.pan && typeof data.pan.x === "number" && typeof data.pan.y === "number") {
          return data.pan;
        }
      }
    } catch { /* ignore */ }
    return { x: 0, y: 0 };
  });

  /* ── Persistence helpers ─────────────────────────────────────── */

  const saveToStorage = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        strokes,
        texts,
        pan,
        ts: Date.now(),
      }));
    } catch { /* quota exceeded, ignore */ }
  }, [strokes, texts, pan]);

  /** Auto-save whenever strokes, texts, or pan change */
  useEffect(() => {
    saveToStorage();
  }, [saveToStorage]);

  /** Explicit save – can be wired to File → Save menu action */
  const saveNow = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        strokes,
        texts,
        pan,
        ts: Date.now(),
      }));
      return true;
    } catch {
      return false;
    }
  }, [strokes, texts, pan]);

  /** Explicit load – can be wired to File → Open Recent menu action.
   *  Returns true if data was found and restored. */
  const loadFromStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return false;
      const data: StoredCanvasData = JSON.parse(saved);
      if (Array.isArray(data.strokes)) setStrokes(data.strokes);
      if (Array.isArray(data.texts)) setTexts(data.texts);
      if (data.pan && typeof data.pan.x === "number" && typeof data.pan.y === "number") {
        setPan(data.pan);
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  /* ── Existing store logic (unchanged) ────────────────────────── */

  const pushHistory = useCallback((label: string, icon: string) => {
    setHistory((prev) => {
      const entry: HistoryEntry = {
        id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        icon,
        ts: Date.now(),
        strokes: [...strokes],
        texts: [...texts],
      };
      return [...prev.slice(-19), entry];
    });
  }, [strokes, texts]);

  const addStroke = useCallback((s: Omit<PaintStroke, "id">) => {
    const newStroke = { ...s, id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
    // Push history BEFORE applying the change, capturing pre-state
    setHistory((prev) => [...prev.slice(-19), {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: "Brush Stroke",
      icon: "brush",
      ts: Date.now(),
      strokes: [...strokes],
      texts: [...texts],
    }]);
    setStrokes((prev) => [...prev, newStroke]);
  }, [strokes, texts]);

  const addText = useCallback((t: Omit<TextLayer, "id">) => {
    const id = `text-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setHistory((prev) => [...prev.slice(-19), {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: "Text Layer",
      icon: "type",
      ts: Date.now(),
      strokes: [...strokes],
      texts: [...texts],
    }]);
    setTexts((prev) => [...prev, { ...t, id }]);
    return id;
  }, [strokes, texts]);

  const updateText = useCallback((id: string, patch: Partial<TextLayer>) => {
    setTexts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const removeText = useCallback((id: string) => {
    setHistory((prev) => [...prev.slice(-19), {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: "Delete Text",
      icon: "trash-2",
      ts: Date.now(),
      strokes: [...strokes],
      texts: [...texts],
    }]);
    setTexts((prev) => prev.filter((t) => t.id !== id));
  }, [strokes, texts]);

  const removeStroke = useCallback((id: string) => {
    setHistory((prev) => [...prev.slice(-19), {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: "Delete Stroke",
      icon: "eraser",
      ts: Date.now(),
      strokes: [...strokes],
      texts: [...texts],
    }]);
    setStrokes((prev) => prev.filter((s) => s.id !== id));
  }, [strokes, texts]);

  const removeNearby = useCallback(
    (xPct: number, yPct: number, radius = 6) => {
      // Remove nearest paint stroke within radius
      let bestStroke: { id: string; d: number } | null = null;
      for (const s of strokes) {
        const dx = s.x - xPct;
        const dy = s.y - yPct;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < radius && (!bestStroke || d < bestStroke.d)) bestStroke = { id: s.id, d };
      }
      if (bestStroke) {
        setHistory((prev) => [...prev.slice(-19), {
          id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: "Erase Stroke",
          icon: "eraser",
          ts: Date.now(),
          strokes: [...strokes],
          texts: [...texts],
        }]);
        setStrokes((prev) => prev.filter((s) => s.id !== bestStroke!.id));
        return;
      }
      // Else remove nearest text layer within radius
      let bestText: { id: string; d: number } | null = null;
      for (const t of texts) {
        const dx = t.x - xPct;
        const dy = t.y - yPct;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < radius && (!bestText || d < bestText.d)) bestText = { id: t.id, d };
      }
      if (bestText) {
        setHistory((prev) => [...prev.slice(-19), {
          id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: "Erase Text",
          icon: "eraser",
          ts: Date.now(),
          strokes: [...strokes],
          texts: [...texts],
        }]);
        setTexts((prev) => prev.filter((t) => t.id !== bestText!.id));
      }
    },
    [strokes, texts]
  );

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setStrokes(last.strokes);
      setTexts(last.texts);
      return prev.slice(0, -1);
    });
  }, []);

  /** Jump to a specific history entry's captured state (rewind). */
  const jumpTo = useCallback((entryId: string) => {
    setHistory((prev) => {
      const idx = prev.findIndex((e) => e.id === entryId);
      if (idx < 0) return prev;
      const target = prev[idx];
      setStrokes(target.strokes);
      setTexts(target.texts);
      // Truncate history to entries up to (but not including) the jumped-to entry,
      // since the captured state is what existed BEFORE that action was applied.
      return prev.slice(0, idx);
    });
  }, []);

  const clearAll = useCallback(() => {
    setHistory((prev) => [...prev.slice(-19), {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: "Clear Canvas",
      icon: "file-plus",
      ts: Date.now(),
      strokes: [...strokes],
      texts: [...texts],
    }]);
    setStrokes([]);
    setTexts([]);
  }, [strokes, texts]);

  const resetView = useCallback(() => {
    setPan({ x: 0, y: 0 });
  }, []);

  return {
    strokes,
    texts,
    pan,
    setPan,
    history,
    addStroke,
    addText,
    updateText,
    removeText,
    removeStroke,
    removeNearby,
    undo,
    jumpTo,
    clearAll,
    resetView,
    saveNow,
    loadFromStorage,
  };
}
