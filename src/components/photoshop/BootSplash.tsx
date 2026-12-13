"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TIPS = [
  "Press V for Move, Z for Zoom, B for Brush, T for Type.",
  "Alt+Click with Zoom to zoom out. Try it!",
  "Click a swatch on the right to recolor everything.",
  "Toggle layers in the right panel to hide projects.",
  "Ctrl+M to switch Designer ↔ Pharmacist mode.",
];

const VERSION_ITEMS = [
  "Initializing color engine…",
  "Loading brush presets…",
  "Compiling layer styles…",
  "Rendering workspace…",
  "Ready!",
];

export function BootSplash({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [tip, setTip] = useState(TIPS[0]);
  const [versionLine, setVersionLine] = useState(0);

  const [particles, setParticles] = useState<
    { x0: string; y0: string; x1: string; y1: string; scale: number; opacity: number; duration: number; delay: number; size: number }[]
  >([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: 12 }, () => ({
        x0: `${10 + Math.random() * 80}%`,
        y0: `${10 + Math.random() * 80}%`,
        x1: `${10 + Math.random() * 80}%`,
        y1: `${10 + Math.random() * 80}%`,
        scale: 1.2 + Math.random() * 0.6,
        opacity: 0.3 + Math.random() * 0.4,
        duration: 2 + Math.random() * 2,
        delay: Math.random() * 1.5,
        size: 4 + Math.random() * 8,
      }))
    );
    setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
  }, []);

  useEffect(() => {
    const start = Date.now();
    const dur = 900;
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / dur);
      setProgress(p);
      // Cycle through version items based on progress
      const idx = Math.min(VERSION_ITEMS.length - 1, Math.floor(p * VERSION_ITEMS.length));
      setVersionLine(idx);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 120);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div className="ps-boot">
      <div className="ps-boot-bg" />
      {/* Animated floating particles — generated after mount so server and
          client render the same markup (no hydration mismatch). */}
      <div className="ps-boot-particles">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="ps-boot-particle"
            initial={{ x: p.x0, y: p.y0, scale: 0, opacity: 0 }}
            animate={{ x: p.x1, y: p.y1, scale: [0, p.scale, 0], opacity: [0, p.opacity, 0] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
            style={{ width: p.size, height: p.size, background: "var(--ps-accent)" }}
          />
        ))}
      </div>
      <div className="ps-boot-card">
        {/* Logo with pulse ring */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
          style={{ position: "relative" }}
        >
          <motion.div
            className="ps-boot-logo-ring"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="ps-boot-logo">Ae</div>
        </motion.div>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="ps-boot-title"
        >
          Abdullah Emad — Photoshop
        </motion.div>

        {/* Animated version line */}
        <AnimatePresence mode="wait">
          <motion.div
            key={versionLine}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.5, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="ps-boot-sub"
          >
            {VERSION_ITEMS[versionLine]}
          </motion.div>
        </AnimatePresence>

        {/* Progress bar with percentage */}
        <div className="ps-boot-bar">
          <motion.div
            className="ps-boot-bar-fill"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.3 }}
          className="ps-boot-percent"
        >
          {Math.round(progress * 100)}%
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="ps-boot-tips"
        >
          {tip}
        </motion.div>
      </div>
    </div>
  );
}
