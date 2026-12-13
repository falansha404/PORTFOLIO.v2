"use client";

import { useCallback, useState } from "react";

export type ToolId = "move" | "zoom" | "brush" | "text" | "marquee" | "eyedropper" | "eraser" | "hand" | "scroll";

export interface Tool {
  id: ToolId;
  label: string;
  shortcut: string;
}

export const TOOLS: Tool[] = [
  { id: "move", label: "Move Tool", shortcut: "V" },
  { id: "marquee", label: "Rectangular Marquee", shortcut: "M" },
  { id: "eyedropper", label: "Eyedropper", shortcut: "I" },
  { id: "brush", label: "Brush Tool", shortcut: "B" },
  { id: "eraser", label: "Eraser Tool", shortcut: "E" },
  { id: "text", label: "Type Tool", shortcut: "T" },
  { id: "zoom", label: "Zoom Tool", shortcut: "Z" },
  { id: "hand", label: "Hand Tool", shortcut: "H" },
  { id: "scroll", label: "Scroll Tool", shortcut: "S" },
];

/**
 * Tracks the currently active Photoshop tool.
 */
export function useTool(initial: ToolId = "move") {
  const [activeTool, setActiveTool] = useState<ToolId>(initial);
  const selectTool = useCallback((id: ToolId) => setActiveTool(id), []);
  return { activeTool, setActiveTool: selectTool, tools: TOOLS };
}
