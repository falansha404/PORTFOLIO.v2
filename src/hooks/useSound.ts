"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * useSound — a small Web-Audio-API-based UI sound effect helper.
 *
 * - Sounds are off by default (respectful of user). Persisted to localStorage.
 * - All sounds are synthesized at runtime — no audio assets needed.
 * - Each "sound" is a short envelope-shaped oscillator blip.
 * - Returns a `play(kind)` function plus `enabled` + `toggle`.
 *
 * Sound kinds:
 *   - "tool"      — soft click when selecting a tool
 *   - "toggle"    — soft up-chirp for mode/dark/eye toggles
 *   - "paint"     — subtle mid tone for brush stroke
 *   - "toast"     — gentle chime for toast notifications
 *   - "open"      — warm open chord for opening project/dialog
 *   - "close"     — descending tone for closing
 *   - "error"     — low buzz for warnings
 */

export type SoundKind = "tool" | "toggle" | "paint" | "toast" | "open" | "close" | "error";

const STORAGE_KEY = "ps-sound-enabled";

export function useSound() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  // Hydrate from localStorage on mount only (avoid SSR mismatch).
  // This is a one-time read of a browser-only preference — the setState-in-effect
  // pattern here is intentional and safe (no cascading renders, runs once).
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored === "1") setEnabled(true);
    } catch {
      /* ignore */
    }
  }, []);

  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      try {
        const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        ctxRef.current = new Ctor();
      } catch {
        return null;
      }
    }
    // Some browsers start the context in "suspended" state until a user gesture
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const play = useCallback((kind: SoundKind) => {
    if (!enabled) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Each kind: array of { freq, start, dur, type, gain }
    const presets: Record<SoundKind, { freq: number; start: number; dur: number; type: OscillatorType; gain: number; slideTo?: number }[]> = {
      tool:    [{ freq: 880, start: 0,    dur: 0.05, type: "triangle", gain: 0.06 }],
      toggle:  [{ freq: 660, start: 0,    dur: 0.08, type: "sine",     gain: 0.08, slideTo: 990 }],
      paint:   [{ freq: 220, start: 0,    dur: 0.06, type: "sine",     gain: 0.04 }],
      toast:   [{ freq: 880, start: 0,    dur: 0.10, type: "sine",     gain: 0.07, slideTo: 1320 }],
      open:    [{ freq: 440, start: 0,    dur: 0.12, type: "triangle", gain: 0.08, slideTo: 660 },
                { freq: 660, start: 0.06, dur: 0.12, type: "triangle", gain: 0.06, slideTo: 880 }],
      close:   [{ freq: 660, start: 0,    dur: 0.10, type: "sine",     gain: 0.07, slideTo: 330 }],
      error:   [{ freq: 180, start: 0,    dur: 0.18, type: "sawtooth", gain: 0.06, slideTo: 120 }],
    };

    const nodes = presets[kind];
    for (const n of nodes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      if (n.slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, n.slideTo), now + n.start + n.dur);
      }
      // ADSR-ish envelope: quick attack, exponential decay
      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  }, [enabled, ensureCtx]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      // Play a confirmation chirp when enabling
      if (next) {
        // Need to ensure context resumed on this user gesture
        const ctx = ensureCtx();
        if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
        // Defer to next tick so `enabled` state doesn't gate the play
        setTimeout(() => {
          const c = ctxRef.current;
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          osc.connect(gain).connect(c.destination);
          osc.start(now);
          osc.stop(now + 0.2);
        }, 10);
      }
      return next;
    });
  }, [ensureCtx]);

  return { enabled, play, toggle };
}
