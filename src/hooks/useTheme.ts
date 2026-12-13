"use client";

import { useCallback, useEffect, useState } from "react";
import { swatches, type Swatch } from "@/lib/data";

const DEFAULT_SWATCH = swatches[1]; // Mint Fresh

/**
 * Controls the workspace accent color (swatch) + dark/light mode.
 * Injects CSS variables onto the PhotoshopUI root element.
 */
export function useTheme() {
  const [swatch, setSwatch] = useState<Swatch>(DEFAULT_SWATCH);
  const [dark, setDark] = useState(true);

  const toggleDark = useCallback(() => setDark((d) => !d), []);

  const apply = useCallback((sw: Swatch, isDark: boolean) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.style.setProperty("--ps-accent", sw.accent);
    root.style.setProperty("--ps-accent-faint", sw.accentFaint);
    root.style.setProperty("--ps-accent-soft", sw.accentSoft);
    root.style.setProperty("--ps-accent-glow", sw.glow);
    root.style.setProperty("--ps-accent-mid", sw.accentMid);
    root.style.setProperty("--ps-accent-strong", sw.accentStrong);
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    apply(swatch, dark);
  }, [swatch, dark, apply]);

  return {
    swatch,
    setSwatch,
    swatches,
    dark,
    toggleDark,
    setDark,
  };
}
