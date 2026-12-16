"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Move, ZoomIn, Brush, Type as TypeIcon, Square, Pipette, Eraser, Hand, ArrowUpDown, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import type { ToolId } from "@/hooks/useTool";
import { brushColors } from "@/lib/data";

interface OptionsBarProps {
  activeTool: ToolId;
  zoom: number;
  brushColor: string;
  brushSize: number;
  opacity: number;
  brushHardness: number;
  brushShape: "round" | "square";
  onBrushColor: (c: string) => void;
  onBrushSize: (n: number) => void;
  onOpacity: (n: number) => void;
  onBrushHardness: (n: number) => void;
  onBrushShape: (s: "round" | "square") => void;
  textSize: number;
  textColor: string;
  textBold: boolean;
  textItalic: boolean;
  textAlign: "left" | "center" | "right";
  onTextSize: (n: number) => void;
  onTextColor: (c: string) => void;
  onTextBold: (b: boolean) => void;
  onTextItalic: (i: boolean) => void;
  onTextAlign: (a: "left" | "center" | "right") => void;
  sampledColors?: string[];
  onPickSampled?: (c: string) => void;
  showColorPicker: boolean;
  onToggleColorPicker: () => void;
  onBrushPreset: (preset: { size: number; hardness: number; shape: "round" | "square" }) => void;
}

const ICONS: Record<ToolId, typeof Move> = {
  move: Move,
  zoom: ZoomIn,
  brush: Brush,
  text: TypeIcon,
  marquee: Square,
  eyedropper: Pipette,
  eraser: Eraser,
  hand: Hand,
  scroll: ArrowUpDown,
};

const LABELS: Record<ToolId, string> = {
  move: "Move",
  zoom: "Zoom",
  brush: "Brush",
  text: "Type",
  marquee: "Marquee",
  eyedropper: "Eyedropper",
  eraser: "Eraser",
  hand: "Hand",
  scroll: "Scroll",
};

const TEXT_QUICK_COLORS = [
  { label: "White", color: "#ffffff" },
  { label: "Accent", color: "accent" },
  { label: "Dark", color: "#1f2937" },
  { label: "Violet", color: "#a78bfa" },
  { label: "Rose", color: "#fb7185" },
];

// ─── HSL ↔ Hex conversion utilities ───────────────────────────────────────────

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * Math.max(0, Math.min(1, color)))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return { h: 0, s: 100, l: 50 };
  let r = parseInt(m[1], 16) / 255;
  let g = parseInt(m[2], 16) / 255;
  let b = parseInt(m[3], 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// ─── Brush presets ────────────────────────────────────────────────────────────

const BRUSH_PRESETS = [
  { name: "Soft Round", size: 28, hardness: 20, shape: "round" as const },
  { name: "Hard Round", size: 20, hardness: 100, shape: "round" as const },
  { name: "Calligraphy", size: 32, hardness: 80, shape: "square" as const },
  { name: "Spray", size: 48, hardness: 0, shape: "round" as const },
  { name: "Flat", size: 36, hardness: 90, shape: "square" as const },
  { name: "Airbrush", size: 16, hardness: 10, shape: "round" as const },
];

// ─── HSL Color Picker sub-component ──────────────────────────────────────────

function HSLColorPicker({
  initialColor,
  onColorChange,
}: {
  initialColor: string;
  onColorChange: (hex: string) => void;
}) {
  const [hsl, setHsl] = useState(() => hexToHsl(initialColor));
  const [hexInput, setHexInput] = useState(() => initialColor.toUpperCase());
  // Sync HSL state when the parent prop changes (e.g. swatch change)
  useEffect(() => {
    setHsl(hexToHsl(initialColor));
    setHexInput(initialColor.toUpperCase());
  }, [initialColor]);
  const slRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const draggingSL = useRef(false);
  const draggingHue = useRef(false);

  const currentHex = hslToHex(hsl.h, hsl.s, hsl.l);

  const updateFromHSL = useCallback(
    (h: number, s: number, l: number) => {
      const hex = hslToHex(h, s, l);
      setHsl({ h, s, l });
      setHexInput(hex.toUpperCase());
      onColorChange(hex);
    },
    [onColorChange]
  );

  // Hue strip interaction
  const handleHueInteraction = useCallback(
    (clientX: number) => {
      if (!hueRef.current) return;
      const rect = hueRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const hue = Math.round((x / rect.width) * 360);
      updateFromHSL(hue, hsl.s, hsl.l);
    },
    [hsl.s, hsl.l, updateFromHSL]
  );

  const onHueDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      draggingHue.current = true;
      handleHueInteraction(e.clientX);
      const onMove = (ev: MouseEvent) => {
        if (draggingHue.current) handleHueInteraction(ev.clientX);
      };
      const onUp = () => {
        draggingHue.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [handleHueInteraction]
  );

  // SL square interaction
  const handleSLInteraction = useCallback(
    (clientX: number, clientY: number) => {
      if (!slRef.current) return;
      const rect = slRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const y = Math.max(0, Math.min(clientY - rect.top, rect.height));
      const s = Math.round((x / rect.width) * 100);
      const l = Math.round(100 - (y / rect.height) * 100);
      updateFromHSL(hsl.h, s, l);
    },
    [hsl.h, updateFromHSL]
  );

  const onSLDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      draggingSL.current = true;
      handleSLInteraction(e.clientX, e.clientY);
      const onMove = (ev: MouseEvent) => {
        if (draggingSL.current) handleSLInteraction(ev.clientX, ev.clientY);
      };
      const onUp = () => {
        draggingSL.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [handleSLInteraction]
  );

  const handleHexChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setHexInput(val);
      // Try parsing if it looks like a valid hex
      const clean = val.startsWith("#") ? val : `#${val}`;
      if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
        const parsed = hexToHsl(clean);
        setHsl(parsed);
        onColorChange(clean);
      }
    },
    [onColorChange]
  );

  return (
    <div className="ps-hsl-picker">
      <div className="ps-hsl-sl-square" ref={slRef} onMouseDown={onSLDown}>
        {/* SL square: white-to-transparent gradient on top of hue-to-black gradient */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 4,
            background: `linear-gradient(to bottom, #fff 0%, hsl(${hsl.h}, 100%, 50%) 50%, #000 100%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 4,
            background: "linear-gradient(to right, #fff, transparent)",
          }}
        />
        {/* SL indicator */}
        <div
          className="ps-hsl-sl-indicator"
          style={{
            left: `${hsl.s}%`,
            top: `${100 - hsl.l}%`,
          }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {/* Hue strip */}
        <div className="ps-hsl-hue-strip" ref={hueRef} onMouseDown={onHueDown}>
          <div
            className="ps-hsl-hue-indicator"
            style={{ left: `${(hsl.h / 360) * 100}%` }}
          />
        </div>
        {/* Current color swatch + hex input */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <div className="ps-hsl-current-swatch" style={{ background: currentHex }} />
          <input
            className="ps-hsl-hex-input"
            type="text"
            value={hexInput}
            onChange={handleHexChange}
            maxLength={7}
            aria-label="Hex color value"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Brush Preset Icon sub-component ─────────────────────────────────────────

function BrushPresetIcon({ preset }: { preset: (typeof BRUSH_PRESETS)[number] }) {
  const { name, hardness, shape } = preset;

  if (name === "Soft Round") {
    // Soft blurry circle
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="6" fill="var(--ps-text-dim)" opacity={0.3} />
        <circle cx="8" cy="8" r="4" fill="var(--ps-text-dim)" opacity={0.6} />
        <circle cx="8" cy="8" r="2" fill="var(--ps-text-dim)" opacity={0.9} />
      </svg>
    );
  }
  if (name === "Hard Round") {
    // Crisp circle
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="5" fill="var(--ps-text-dim)" />
      </svg>
    );
  }
  if (name === "Calligraphy") {
    // Tilted square
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <rect
          x="4"
          y="4"
          width="8"
          height="8"
          fill="var(--ps-text-dim)"
          transform="rotate(45 8 8)"
        />
      </svg>
    );
  }
  if (name === "Spray") {
    // Dotted scatter pattern
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="1" fill="var(--ps-text-dim)" />
        <circle cx="5" cy="6" r="0.8" fill="var(--ps-text-dim)" opacity={0.7} />
        <circle cx="11" cy="5" r="0.8" fill="var(--ps-text-dim)" opacity={0.7} />
        <circle cx="6" cy="11" r="0.8" fill="var(--ps-text-dim)" opacity={0.7} />
        <circle cx="10" cy="10" r="0.8" fill="var(--ps-text-dim)" opacity={0.7} />
        <circle cx="4" cy="9" r="0.6" fill="var(--ps-text-dim)" opacity={0.5} />
        <circle cx="12" cy="8" r="0.6" fill="var(--ps-text-dim)" opacity={0.5} />
        <circle cx="8" cy="4" r="0.6" fill="var(--ps-text-dim)" opacity={0.5} />
        <circle cx="8" cy="12" r="0.6" fill="var(--ps-text-dim)" opacity={0.5} />
        <circle cx="3" cy="8" r="0.5" fill="var(--ps-text-dim)" opacity={0.4} />
        <circle cx="13" cy="7" r="0.5" fill="var(--ps-text-dim)" opacity={0.4} />
      </svg>
    );
  }
  if (name === "Flat") {
    // Flat rectangle
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <rect x="3" y="5" width="10" height="6" fill="var(--ps-text-dim)" rx="1" />
      </svg>
    );
  }
  if (name === "Airbrush") {
    // Tiny soft dot
    return (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="3" fill="var(--ps-text-dim)" opacity={0.3} />
        <circle cx="8" cy="8" r="1.5" fill="var(--ps-text-dim)" opacity={0.8} />
      </svg>
    );
  }

  // Fallback
  return shape === "round" ? (
    <svg width="16" height="16" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="5" fill="var(--ps-text-dim)" opacity={hardness / 100} />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 16 16">
      <rect x="3" y="3" width="10" height="10" fill="var(--ps-text-dim)" opacity={hardness / 100} />
    </svg>
  );
}

// ─── Main OptionsBar component ────────────────────────────────────────────────

export function OptionsBar({
  activeTool,
  zoom,
  brushColor,
  brushSize,
  opacity,
  brushHardness,
  brushShape,
  onBrushColor,
  onBrushSize,
  onOpacity,
  onBrushHardness,
  onBrushShape,
  textSize,
  textColor,
  textBold,
  textItalic,
  textAlign,
  onTextSize,
  onTextColor,
  onTextBold,
  onTextItalic,
  onTextAlign,
  sampledColors,
  onPickSampled,
  showColorPicker,
  onToggleColorPicker,
  onBrushPreset,
}: OptionsBarProps) {
  const Icon = ICONS[activeTool];

  // Resolve "accent" to the actual CSS var value at render time
  const resolveAccent = (): string => {
    return getComputedStyle(document.documentElement).getPropertyValue("--ps-accent").trim() || "#2dd4bf";
  };

  const handleQuickColor = (item: { label: string; color: string }) => {
    if (item.color === "accent") {
      onTextColor(resolveAccent());
    } else {
      onTextColor(item.color);
    }
  };

  // Get display color for the swatch
  const displayTextColor = textColor;

  // Determine if a brush preset is active
  const activePresetIndex = BRUSH_PRESETS.findIndex(
    (p) => p.size === brushSize && p.hardness === brushHardness && p.shape === brushShape
  );

  return (
    <div className="ps-optionsbar">
      <div className="ps-tool-label">
        <span className="accent-dot" />
        <Icon size={14} />
        {LABELS[activeTool]}
      </div>

      <div className="ps-opt-divider" />

      {activeTool === "brush" && (
        <>
          {/* Brush Presets Gallery */}
          <div className="ps-brush-presets">
            {BRUSH_PRESETS.map((preset, i) => (
              <button
                key={preset.name}
                type="button"
                className={`ps-brush-preset-btn ${activePresetIndex === i ? "active" : ""}`}
                onClick={() => onBrushPreset(preset)}
                title={preset.name}
                aria-label={preset.name}
              >
                <BrushPresetIcon preset={preset} />
              </button>
            ))}
          </div>
          <div className="ps-opt-divider" />

          {/* Color section: swatch + toggle + palette or HSL picker */}
          <div className="ps-opt-group">
            <div
              className="ps-brush-color"
              style={{ background: brushColor }}
              title={`Brush color: ${brushColor}`}
            />
            <button
              type="button"
              className={`ps-color-picker-toggle ${showColorPicker ? "active" : ""}`}
              onClick={onToggleColorPicker}
              title={showColorPicker ? "Close color picker" : "Open color picker"}
              aria-label={showColorPicker ? "Close color picker" : "Open color picker"}
            >
              🎨
            </button>
            {showColorPicker ? (
              <HSLColorPicker initialColor={brushColor} onColorChange={onBrushColor} />
            ) : (
              <>
                <div className="ps-brush-palette">
                  {brushColors.map((c) => (
                    <div
                      key={c}
                      className={`ps-brush-swatch ${c === brushColor ? "active" : ""}`}
                      style={{ background: c }}
                      onClick={() => onBrushColor(c)}
                      title={c}
                    />
                  ))}
                </div>
                {sampledColors && sampledColors.length > 0 && (
                  <div className="ps-sampled-palette mini">
                    {sampledColors.slice(0, 8).map((c, i) => (
                      <button
                        key={`b-${c}-${i}`}
                        type="button"
                        className={`ps-sampled-swatch ${c === brushColor ? "active" : ""}`}
                        style={{ background: c }}
                        onClick={() => onPickSampled?.(c)}
                        title={`Pick ${c}`}
                        aria-label={`Pick sampled color ${c}`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          <div className="ps-opt-divider" />
          <div className="ps-opt-group">
            <span>Size:</span>
            <input
              className="ps-opt-input"
              type="number"
              min={4}
              max={120}
              value={brushSize}
              onChange={(e) => onBrushSize(Number(e.target.value) || 20)}
            />
            <span>px</span>
          </div>
          <div className="ps-opt-divider" />
          <div className="ps-opt-group">
            <span>Opacity:</span>
            <input
              className="ps-opt-input"
              type="number"
              min={10}
              max={100}
              value={opacity}
              onChange={(e) => onOpacity(Number(e.target.value) || 100)}
            />
            <span>%</span>
          </div>
          <div className="ps-opt-divider" />
          <div className="ps-opt-group">
            <span>Hardness:</span>
            <input
              type="range"
              className="ps-hardness-slider"
              min={0}
              max={100}
              value={brushHardness}
              onChange={(e) => onBrushHardness(Number(e.target.value))}
              aria-label="Brush hardness"
            />
            <span className="ps-hardness-val">{brushHardness}%</span>
          </div>
          <div className="ps-opt-divider" />
          <div className="ps-opt-group">
            <span>Shape:</span>
            <button
              type="button"
              className={`ps-shape-btn ${brushShape === "round" ? "active" : ""}`}
              onClick={() => onBrushShape("round")}
              title="Round brush"
              aria-label="Round brush"
            >
              <span className="ps-shape-icon round" />
            </button>
            <button
              type="button"
              className={`ps-shape-btn ${brushShape === "square" ? "active" : ""}`}
              onClick={() => onBrushShape("square")}
              title="Square brush"
              aria-label="Square brush"
            >
              <span className="ps-shape-icon square" />
            </button>
          </div>
        </>
      )}

      {activeTool === "eraser" && (
        <>
          <div className="ps-opt-group">
            <span>Size:</span>
            <input
              className="ps-opt-input"
              type="number"
              min={4}
              max={120}
              value={brushSize}
              onChange={(e) => onBrushSize(Number(e.target.value) || 20)}
            />
            <span>px</span>
          </div>
          <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
            Erases paint splatters & text near cursor
          </div>
        </>
      )}

      {activeTool === "zoom" && (
        <>
          <div className="ps-opt-group">
            <input
              className="ps-opt-input"
              type="number"
              min={25}
              max={300}
              value={zoom}
              readOnly
            />
            <span>%</span>
          </div>
          <div className="ps-opt-divider" />
          <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
            Click to zoom in · Alt+Click to zoom out
          </div>
        </>
      )}

      {activeTool === "move" && (
        <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
          Click + drag to pan the canvas · Scroll to pan vertically
        </div>
      )}

      {activeTool === "text" && (
        <>
          {/* Font Size */}
          <div className="ps-opt-group">
            <span>Size:</span>
            <input
              className="ps-opt-input"
              type="number"
              min={12}
              max={72}
              value={textSize}
              onChange={(e) => onTextSize(Math.max(12, Math.min(72, Number(e.target.value) || 18)))}
            />
            <span>px</span>
          </div>
          <div className="ps-opt-divider" />

          {/* Color section: swatch + toggle + chips or HSL picker */}
          <div className="ps-opt-group">
            <div
              className="ps-text-color-swatch"
              style={{ background: displayTextColor }}
              title={`Text color: ${displayTextColor}`}
            />
            <button
              type="button"
              className={`ps-color-picker-toggle ${showColorPicker ? "active" : ""}`}
              onClick={onToggleColorPicker}
              title={showColorPicker ? "Close color picker" : "Open color picker"}
              aria-label={showColorPicker ? "Close color picker" : "Open color picker"}
            >
              🎨
            </button>
            {showColorPicker ? (
              <HSLColorPicker initialColor={textColor} onColorChange={onTextColor} />
            ) : (
              <div className="ps-text-color-chips">
                {TEXT_QUICK_COLORS.map((item) => (
                  <div
                    key={item.label}
                    className={`ps-text-color-chip ${
                      (item.color === "accent" && textColor === resolveAccent()) || item.color === textColor
                        ? "active"
                        : ""
                    }`}
                    style={{
                      background: item.color === "accent" ? resolveAccent() : item.color,
                    }}
                    onClick={() => handleQuickColor(item)}
                    title={item.label}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="ps-opt-divider" />

          {/* Bold / Italic toggles */}
          <div className="ps-opt-group">
            <button
              type="button"
              className={`ps-text-style-btn ${textBold ? "active" : ""}`}
              onClick={() => onTextBold(!textBold)}
              title="Bold"
            >
              <span style={{ fontWeight: 700, fontSize: 13 }}>B</span>
            </button>
            <button
              type="button"
              className={`ps-text-style-btn ${textItalic ? "active" : ""}`}
              onClick={() => onTextItalic(!textItalic)}
              title="Italic"
            >
              <span style={{ fontStyle: "italic", fontSize: 13 }}>I</span>
            </button>
          </div>
          <div className="ps-opt-divider" />

          {/* Alignment buttons */}
          <div className="ps-opt-group">
            <button
              type="button"
              className={`ps-text-style-btn ${textAlign === "left" ? "active" : ""}`}
              onClick={() => onTextAlign("left")}
              title="Align Left"
            >
              <AlignLeft size={13} />
            </button>
            <button
              type="button"
              className={`ps-text-style-btn ${textAlign === "center" ? "active" : ""}`}
              onClick={() => onTextAlign("center")}
              title="Align Center"
            >
              <AlignCenter size={13} />
            </button>
            <button
              type="button"
              className={`ps-text-style-btn ${textAlign === "right" ? "active" : ""}`}
              onClick={() => onTextAlign("right")}
              title="Align Right"
            >
              <AlignRight size={13} />
            </button>
          </div>
          <div className="ps-opt-divider" />

          <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
            Click canvas to drop text layer
          </div>
        </>
      )}

      {activeTool === "hand" && (
        <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
          Drag to pan the canvas
        </div>
      )}

      {activeTool === "scroll" && (
        <>
          <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
            Drag to scroll · scroll wheel always works
          </div>
          <div className="ps-opt-divider" />
          <button
            type="button"
            className="ps-tool-chip"
            onClick={() => {
              const art = document.querySelector(".ps-artboard") as HTMLElement | null;
              art?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            ↑ Top
          </button>
          <button
            type="button"
            className="ps-tool-chip"
            onClick={() => {
              const art = document.querySelector(".ps-artboard") as HTMLElement | null;
              if (art) art.scrollTo({ top: art.scrollHeight, behavior: "smooth" });
            }}
          >
            ↓ Bottom
          </button>
        </>
      )}

      {activeTool === "marquee" && (
        <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
          Drag to select · Esc to deselect
        </div>
      )}

      {activeTool === "eyedropper" && (
        <>
          <div className="ps-opt-group" style={{ color: "var(--ps-text-dimmer)" }}>
            Sample a color from the canvas
          </div>
          {sampledColors && sampledColors.length > 0 && (
            <>
              <div className="ps-opt-divider" />
              <div className="ps-opt-group">
                <span>Recent:</span>
                <div className="ps-sampled-palette">
                  {sampledColors.map((c, i) => (
                    <button
                      key={`${c}-${i}`}
                      type="button"
                      className="ps-sampled-swatch"
                      style={{ background: c }}
                      onClick={() => onPickSampled?.(c)}
                      title={`Pick ${c}`}
                      aria-label={`Pick sampled color ${c}`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      <div className="ps-spacer" />

      <div className="ps-opt-group ps-hide-sm" style={{ color: "var(--ps-text-dimmer)", fontStyle: "italic" }}>
        Auto-Select: Layer
      </div>
    </div>
  );
}
