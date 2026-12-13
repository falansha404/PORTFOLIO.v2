"use client";

import { useCallback, useState } from "react";

export const MIN_ZOOM = 25;
export const MAX_ZOOM = 300;
export const ZOOM_STEP = 25;

/**
 * Controls canvas zoom level (25% – 300%).
 */
export function useZoom(initial = 100) {
  const [zoom, setZoom] = useState(initial);

  const clamp = (z: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));

  const zoomIn = useCallback((step = ZOOM_STEP) => setZoom((z) => clamp(z + step)), []);
  const zoomOut = useCallback((step = ZOOM_STEP) => setZoom((z) => clamp(z - step)), []);
  const setZoomClamped = useCallback((z: number) => setZoom(clamp(z)), []);
  const reset = useCallback(() => setZoom(100), []);

  return { zoom, setZoom: setZoomClamped, zoomIn, zoomOut, reset };
}
