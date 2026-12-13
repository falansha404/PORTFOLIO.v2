"use client";

import { motion } from "framer-motion";
import { Eye, EyeOff, RotateCcw, Layers3 } from "lucide-react";

export interface ChannelsState {
  r: boolean;
  g: boolean;
  b: boolean;
}

interface ChannelsPanelProps {
  channels: ChannelsState;
  onChange: (next: ChannelsState) => void;
  onReset: () => void;
}

interface ChannelRow {
  key: keyof ChannelsState;
  label: string;
  hex: string;
  description: string;
}

const CHANNELS: ChannelRow[] = [
  { key: "r", label: "Red",   hex: "#ef4444", description: "R channel — warm tones, skin, apparel reds" },
  { key: "g", label: "Green", hex: "#22c55e", description: "G channel — nature, balance, mid-tones" },
  { key: "b", label: "Blue",  hex: "#3b82f6", description: "B channel — cool tones, shadows, skies" },
];

/** Build a CSS filter that isolates the active channels. */
export function channelsToFilter(c: ChannelsState): string {
  const { r, g, b } = c;
  if (r && g && b) return "none";
  if (r && !g && !b) return "saturate(8) sepia(1) hue-rotate(-50deg) brightness(0.95)";
  if (!r && g && !b) return "saturate(8) sepia(1) hue-rotate(80deg) brightness(0.9)";
  if (!r && !g && b) return "saturate(8) sepia(1) hue-rotate(180deg) brightness(0.95)";
  if (r && g && !b) return "saturate(2.5) sepia(0.6) hue-rotate(-25deg) brightness(1.02)";
  if (r && !g && b) return "saturate(2.5) sepia(0.6) hue-rotate(-110deg) brightness(1.02)";
  if (!r && g && b) return "saturate(2.5) sepia(0.6) hue-rotate(95deg) brightness(1.02)";
  return "brightness(0)";
}

export function ChannelsPanel({ channels, onChange, onReset }: ChannelsPanelProps) {
  const allOn = channels.r && channels.g && channels.b;
  const anyOff = !channels.r || !channels.g || !channels.b;

  const toggle = (key: keyof ChannelsState) => {
    onChange({ ...channels, [key]: !channels[key] });
  };

  const setOnly = (key: keyof ChannelsState) => {
    onChange({ r: key === "r", g: key === "g", b: key === "b" });
  };

  return (
    <div className="ps-panel-section">
      <div className="ps-panel-head">
        <span><Layers3 size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />Channels</span>
        <button
          type="button"
          className={`ps-adj-reset ${anyOff ? "active" : ""}`}
          onClick={onReset}
          disabled={!anyOff}
          title="Reset to RGB"
          aria-label="Reset channels"
        >
          <RotateCcw size={10} /> RGB
        </button>
      </div>

      <div className="ps-channels-list">
        {CHANNELS.map((ch, i) => {
          const isOn = channels[ch.key];
          return (
            <motion.div
              key={ch.key}
              className={`ps-channel-row ${isOn ? "on" : "off"}`}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{ "--ch-color": ch.hex } as React.CSSProperties}
            >
              <button
                type="button"
                className="ps-channel-toggle"
                onClick={() => toggle(ch.key)}
                aria-pressed={isOn}
                aria-label={`Toggle ${ch.label} channel`}
                title={`${isOn ? "Hide" : "Show"} ${ch.label} channel`}
              >
                {isOn ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
              <button
                type="button"
                className="ps-channel-name"
                onClick={() => setOnly(ch.key)}
                title={`Isolate ${ch.label} only`}
              >
                <span className="ps-channel-swatch" style={{ background: ch.hex }} />
                <span className="ps-channel-label">{ch.label}</span>
                <span className="ps-channel-key">{ch.key.toUpperCase()}</span>
              </button>
              <div className="ps-channel-preview" aria-hidden>
                <div
                  className="ps-channel-preview-fill"
                  style={{
                    background: isOn ? ch.hex : "transparent",
                    opacity: isOn ? 0.85 : 0,
                  }}
                />
                <div className="ps-channel-preview-stripes" />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="ps-channels-presets">
        <span className="ps-channels-presets-label">Quick mix</span>
        <div className="ps-channels-presets-grid">
          <button
            type="button"
            className={`ps-channels-preset ${allOn ? "active" : ""}`}
            onClick={() => onChange({ r: true, g: true, b: true })}
            title="RGB — full color"
          >
            <span className="ps-channels-preset-dot r" />
            <span className="ps-channels-preset-dot g" />
            <span className="ps-channels-preset-dot b" />
            <span>RGB</span>
          </button>
          <button
            type="button"
            className={`ps-channels-preset ${channels.r && !channels.g && !channels.b ? "active" : ""}`}
            onClick={() => onChange({ r: true, g: false, b: false })}
            title="Red only"
          >
            <span className="ps-channels-preset-dot r" />
            <span>R</span>
          </button>
          <button
            type="button"
            className={`ps-channels-preset ${!channels.r && channels.g && !channels.b ? "active" : ""}`}
            onClick={() => onChange({ r: false, g: true, b: false })}
            title="Green only"
          >
            <span className="ps-channels-preset-dot g" />
            <span>G</span>
          </button>
          <button
            type="button"
            className={`ps-channels-preset ${!channels.r && !channels.g && channels.b ? "active" : ""}`}
            onClick={() => onChange({ r: false, g: false, b: true })}
            title="Blue only"
          >
            <span className="ps-channels-preset-dot b" />
            <span>B</span>
          </button>
        </div>
      </div>

      <div className="ps-channels-hint">
        {allOn
          ? "All channels visible — full RGB color."
          : anyOff
            ? `${[!channels.r && "Red", !channels.g && "Green", !channels.b && "Blue"].filter(Boolean).join(", ")} hidden — channel isolation active.`
            : ""}
      </div>
    </div>
  );
}
