"use client";

import { Minus, Plus, MousePointer2, Pipette, Download, Crosshair } from "lucide-react";

interface StatusBarProps {
  zoom: number;
  mode: "design" | "pharma";
  activeToolLabel: string;
  projectTitle: string | null;
  layerCount: number;
  strokeCount: number;
  textCount: number;
  brushColor: string;
  cursorX?: number | null;
  cursorY?: number | null;
  exporting?: boolean;
  canvasRotation?: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onExport?: () => void;
}

export function StatusBar({
  zoom,
  mode,
  activeToolLabel,
  projectTitle,
  layerCount,
  strokeCount,
  textCount,
  brushColor,
  cursorX,
  cursorY,
  exporting,
  canvasRotation = 0,
  onZoomIn,
  onZoomOut,
  onExport,
}: StatusBarProps) {
  const docName = projectTitle ?? (mode === "design" ? "designer.psd" : "pharma.psd");
  const hasCoords = cursorX != null && cursorY != null;
  return (
    <div className="ps-statusbar">
      <div className="ps-status-section accent">
        <span className="ps-status-mode-dot" />
        {mode === "design" ? "Designer Mode" : "Pharmacist Mode"}
      </div>
      <div className="ps-status-section">
        <MousePointer2 size={11} />
        {activeToolLabel}
      </div>
      <div className="ps-status-section ps-hide-sm">
        Doc: <strong style={{ color: "var(--ps-text)", marginLeft: 4 }}>{docName}</strong>
      </div>
      <div className="ps-status-section ps-hide-sm">
        Layers: {layerCount}
      </div>
      {canvasRotation !== 0 && (
        <div className="ps-status-section ps-hide-md">
          Rotation: {canvasRotation}°
        </div>
      )}
      <div className="ps-status-section ps-hide-md">
        Strokes: {strokeCount} · Text: {textCount}
      </div>
      <div className="ps-status-section ps-status-color-readout" title="Active brush color">
        <Pipette size={11} />
        <span
          className="ps-status-color-swatch"
          style={{ background: brushColor }}
        />
        <span className="ps-status-color-hex">{brushColor.toUpperCase()}</span>
      </div>
      {hasCoords && (
        <div className="ps-status-coords" title="Cursor position (px, in artboard space)">
          <Crosshair size={10} />
          <span><span className="axis">X</span> <span className="val">{Math.round(cursorX!)}</span></span>
          <span><span className="axis">Y</span> <span className="val">{Math.round(cursorY!)}</span></span>
        </div>
      )}
      <div className="ps-spacer" />
      {onExport && (
        <button
          type="button"
          className={`ps-status-export ${exporting ? "exporting" : ""}`}
          onClick={onExport}
          title="Export current artboard as PNG"
          disabled={exporting}
        >
          <Download size={11} />
          {exporting ? "Exporting…" : "Export PNG"}
        </button>
      )}
      <div className="ps-status-section">
        <button
          type="button"
          className="ps-status-zoom-btn"
          onClick={() => onZoomOut()}
          title="Zoom out"
          aria-label="Zoom out"
        >
          <Minus size={11} />
        </button>
        <span style={{ fontFamily: "var(--font-geist-mono)", color: "var(--ps-text)" }}>
          {zoom}%
        </span>
        <button
          type="button"
          className="ps-status-zoom-btn"
          onClick={() => onZoomIn()}
          title="Zoom in"
          aria-label="Zoom in"
        >
          <Plus size={11} />
        </button>
      </div>
      <div className="ps-status-section ps-hide-sm">
        © {new Date().getFullYear()} Abdullah Emad
      </div>
    </div>
  );
}
