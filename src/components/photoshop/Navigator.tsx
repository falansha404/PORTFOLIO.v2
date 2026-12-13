"use client";

import { useCallback, useMemo, useRef } from "react";

interface NavigatorProps {
  viewport: {
    vpW: number;
    vpH: number;
    docW: number;
    docH: number;
    scrollX: number;
    scrollY: number;
    zoom: number;
  } | null;
  onScrollTo?: (fracX: number, fracY: number) => void;
  docTitle?: string;
}

/**
 * Photoshop-style Navigator mini-map.
 * Shows the full artboard (doc) as a small rectangle, with a tinted rectangle
 * indicating the current viewport position. Click anywhere on the navigator
 * to scroll the artboard to that point.
 */
export function Navigator({ viewport, onScrollTo, docTitle }: NavigatorProps) {
  const navRef = useRef<HTMLDivElement>(null);

  const geom = useMemo(() => {
    if (!viewport) return null;
    const { vpW, vpH, docW, docH, scrollX, scrollY, zoom } = viewport;
    if (docW <= 0 || docH <= 0) return null;
    // We display the whole doc scaled to fit the navigator (110×80 inner box).
    const NAV_W = 150;
    const NAV_H = 90;
    const docAspect = docW / docH;
    let boxW = NAV_W;
    let boxH = NAV_W / docAspect;
    if (boxH > NAV_H) {
      boxH = NAV_H;
      boxW = NAV_H * docAspect;
    }
    // The visible viewport rectangle, in doc coords, is vpW / zoom × vpH / zoom
    const viewWdoc = vpW / (zoom / 100);
    const viewHdoc = vpH / (zoom / 100);
    // Convert to navigator-space (0..boxW, 0..boxH)
    const scaleNav = boxW / docW;
    const viewX = scrollX * scaleNav;
    const viewY = scrollY * scaleNav;
    const viewW = Math.min(boxW, viewWdoc * scaleNav);
    const viewH = Math.min(boxH, viewHdoc * scaleNav);
    return {
      boxW,
      boxH,
      viewX: Math.max(0, Math.min(boxW - viewW, viewX)),
      viewY: Math.max(0, Math.min(boxH - viewH, viewY)),
      viewW,
      viewH,
      docW,
      docH,
    };
  }, [viewport]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (!onScrollTo || !geom || !navRef.current) return;
      const r = navRef.current.getBoundingClientRect();
      // Center the click in the navigator's box (centered inside navRef)
      const offsetX = (r.width - geom.boxW) / 2;
      const offsetY = (r.height - geom.boxH) / 2;
      const px = e.clientX - r.left - offsetX;
      const py = e.clientY - r.top - offsetY;
      const fracX = Math.max(0, Math.min(1, px / geom.boxW));
      const fracY = Math.max(0, Math.min(1, py / geom.boxH));
      onScrollTo(fracX, fracY);
    },
    [onScrollTo, geom]
  );

  return (
    <div className="ps-navigator-wrap">
      <div className="ps-panel-head">
        <span className="ps-panel-title">Navigator</span>
        <span className="ps-panel-sub">{docTitle ?? "designer.psd"}</span>
      </div>
      <div
        ref={navRef}
        className="ps-navigator"
        onClick={handleClick}
        role="button"
        aria-label="Navigator — click to scroll artboard"
        title="Click to scroll the artboard"
      >
        <div className="ps-navigator-canvas" />
        {geom && (
          <>
            <div
              className="ps-navigator-doc"
              style={{
                left: `calc(50% - ${geom.boxW / 2}px)`,
                top: `calc(50% - ${geom.boxH / 2}px)`,
                width: geom.boxW,
                height: geom.boxH,
              }}
            />
            <div
              className="ps-navigator-view"
              style={{
                left: `calc(50% - ${geom.boxW / 2}px + ${geom.viewX}px)`,
                top: `calc(50% - ${geom.boxH / 2}px + ${geom.viewY}px)`,
                width: geom.viewW,
                height: geom.viewH,
              }}
            />
          </>
        )}
        <div className="ps-navigator-label">
          {geom ? `${Math.round(geom.docW)} × ${Math.round(geom.docH)} px` : "—"}
        </div>
      </div>
    </div>
  );
}
