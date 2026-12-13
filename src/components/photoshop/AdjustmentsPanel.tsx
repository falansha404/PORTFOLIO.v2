"use client";

import { motion } from "framer-motion";
import { RotateCcw, SlidersHorizontal, Sun, Contrast, Droplets, Palette, Aperture, Sparkles } from "lucide-react";

export interface Adjustments {
  brightness: number; // %  (100 = neutral)
  contrast: number;   // %  (100 = neutral)
  saturation: number; // %  (100 = neutral)
  hue: number;        // deg (0 = neutral)
  blur: number;       // px  (0 = neutral)
  sepia: number;      // %  (0 = neutral)
}

export const defaultAdjustments: Adjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
  blur: 0,
  sepia: 0,
};

/** Build a CSS `filter` string from the adjustments state. */
export function adjustmentsToFilter(a: Adjustments): string {
  const parts: string[] = [];
  if (a.brightness !== 100) parts.push(`brightness(${a.brightness}%)`);
  if (a.contrast !== 100)   parts.push(`contrast(${a.contrast}%)`);
  if (a.saturation !== 100) parts.push(`saturate(${a.saturation}%)`);
  if (a.hue !== 0)          parts.push(`hue-rotate(${a.hue}deg)`);
  if (a.blur > 0)           parts.push(`blur(${a.blur}px)`);
  if (a.sepia > 0)          parts.push(`sepia(${a.sepia}%)`);
  return parts.length ? parts.join(" ") : "none";
}

interface AdjustmentsPanelProps {
  adjustments: Adjustments;
  onChange: (next: Adjustments) => void;
  onReset: () => void;
}

interface SliderRow {
  key: keyof Adjustments;
  label: string;
  icon: typeof Sun;
  min: number;
  max: number;
  step: number;
  neutral: number;
  unit: string;
}

const SLIDERS: SliderRow[] = [
  { key: "brightness", label: "Brightness", icon: Sun,        min: 0,   max: 200, step: 1,  neutral: 100, unit: "%" },
  { key: "contrast",   label: "Contrast",   icon: Contrast,   min: 0,   max: 200, step: 1,  neutral: 100, unit: "%" },
  { key: "saturation", label: "Saturation", icon: Droplets,   min: 0,   max: 200, step: 1,  neutral: 100, unit: "%" },
  { key: "hue",        label: "Hue",        icon: Palette,    min: 0,   max: 360, step: 1,  neutral: 0,   unit: "°" },
  { key: "blur",       label: "Blur",       icon: Aperture,   min: 0,   max: 12,  step: 0.1, neutral: 0,   unit: "px" },
  { key: "sepia",      label: "Sepia",      icon: Sparkles,   min: 0,   max: 100, step: 1,  neutral: 0,   unit: "%" },
];

export function AdjustmentsPanel({ adjustments, onChange, onReset }: AdjustmentsPanelProps) {
  const isModified = (key: keyof Adjustments) => adjustments[key] !== defaultAdjustments[key];
  const anyModified = (Object.keys(defaultAdjustments) as (keyof Adjustments)[]).some(isModified);

  const setVal = (key: keyof Adjustments, val: number) => {
    onChange({ ...adjustments, [key]: val });
  };

  return (
    <div className="ps-panel-section">
      <div className="ps-panel-head">
        <span><SlidersHorizontal size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />Adjustments</span>
        <button
          type="button"
          className={`ps-adj-reset ${anyModified ? "active" : ""}`}
          onClick={onReset}
          disabled={!anyModified}
          title="Reset all adjustments"
          aria-label="Reset adjustments"
        >
          <RotateCcw size={10} /> Reset
        </button>
      </div>
      <div className="ps-adj-list">
        {SLIDERS.map((s, i) => {
          const Icon = s.icon;
          const modified = isModified(s.key);
          return (
            <motion.div
              key={s.key}
              className={`ps-adj-row ${modified ? "modified" : ""}`}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <div className="ps-adj-row-head">
                <span className="ps-adj-label">
                  <Icon size={11} /> {s.label}
                </span>
                <span className="ps-adj-value">
                  {adjustments[s.key].toString().replace(/^(\d+\.\d*?)0+$/, "$1").replace(/\.$/, "")}{s.unit}
                </span>
              </div>
              <div className="ps-adj-slider-wrap">
                <div className="ps-adj-tick" style={{ left: `${((s.neutral - s.min) / (s.max - s.min)) * 100}%` }} />
                <input
                  type="range"
                  className="ps-adj-slider"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={adjustments[s.key]}
                  onChange={(e) => setVal(s.key, parseFloat(e.target.value))}
                  aria-label={s.label}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
