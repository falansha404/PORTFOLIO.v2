"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { Swatch } from "@/lib/data";

interface SwatchesProps {
  swatches: Swatch[];
  active: Swatch;
  onChange: (s: Swatch) => void;
}

export function Swatches({ swatches, active, onChange }: SwatchesProps) {
  return (
    <div className="ps-panel-section">
      <div className="ps-panel-head">
        <span>Swatches</span>
        <span className="accent-name">{active.name}</span>
      </div>
      <div className="ps-swatches-grid">
        {swatches.map((s, i) => (
          <motion.div
            key={s.id}
            className={`ps-swatch-chip ${s.id === active.id ? "active" : ""}`}
            style={{ background: s.accent }}
            onClick={() => onChange(s)}
            title={`${s.name} — ${s.blurb}`}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.94 }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03, type: "spring", stiffness: 260, damping: 18 }}
          >
            {s.id === active.id && (
              <Check
                size={12}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  color: "#0b0b0c",
                  strokeWidth: 3,
                }}
              />
            )}
          </motion.div>
        ))}
      </div>
      <div className="ps-swatches-blurb">{active.blurb}</div>
    </div>
  );
}
