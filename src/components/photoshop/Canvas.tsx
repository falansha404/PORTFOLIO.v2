"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Shirt,
  Package,
  ArrowLeft,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  ZoomIn,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Linkedin,
  Sparkles,
  ArrowUpRight,
  ArrowUp,
  Wand2,
  Palette,
  HeartPulse,
  FlaskConical,
  Camera,
  Megaphone,
  Award,
  Moon,
  GraduationCap,
  Pipette,
  Download,
  type LucideIcon,
} from "lucide-react";
import type { ToolId } from "@/hooks/useTool";
import type { Project, SkillCategory } from "@/lib/data";
import { srcSet, COVER_SIZES, TIMELINE_SIZES } from "@/lib/images";
import {
  profile,
  contact,
  designSkills,
  pharmaSkills,
  projects as allProjects,
} from "@/lib/data";
import type { PaintStroke, TextLayer } from "@/hooks/useCanvasStore";
import { adjustmentsToFilter, type Adjustments } from "./AdjustmentsPanel";

/**
 * Before/After image comparison slider — drag handle to reveal the
 * "edited" (full color, after) vs "raw" (grayscale, blurred, before) version
 * of the project cover. Mimics Photoshop's "Compare" overlay.
 */
function BeforeAfterSlider({
  src,
  alt,
  accent,
  onZoom,
}: {
  src: string;
  alt: string;
  accent: string;
  onZoom?: () => void;
}) {
  const [pos, setPos] = useState(50); // 0..100 — percentage of "before" (left) visible
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update position from a pointer X coordinate
  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, pct)));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    setDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  // Keyboard accessibility — Left/Right arrows move by 2%
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPos((p) => Math.max(0, p - 2));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPos((p) => Math.min(100, p + 2));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPos(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPos(100);
    }
  };

  return (
    <div
      ref={containerRef}
      className="ps-ba-slider"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      data-no-pan
    >
      {/* "After" image — full color, visible everywhere */}
      <img
        src={src}
        srcSet={srcSet(src)}
        sizes={TIMELINE_SIZES}
        alt={`${alt} — after`}
        className="ps-ba-img ps-ba-after"
        draggable={false}
       loading="lazy" decoding="async" />
      {/* "Before" image — grayscale + blurred, clipped to left of divider */}
      <img
        src={src}
        srcSet={srcSet(src)}
        sizes={TIMELINE_SIZES}
        alt={`${alt} — before`}
        className="ps-ba-img ps-ba-before"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
       loading="lazy" decoding="async" />
      {/* Labels */}
      <span className="ps-ba-label ps-ba-label-before">BEFORE</span>
      <span className="ps-ba-label ps-ba-label-after">AFTER</span>

      {/* Click-to-zoom button — opens the cover in the lightbox */}
      {onZoom && (
        <button
          type="button"
          className="ps-ba-zoom-btn"
          onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
          onClick={(e) => { e.stopPropagation(); onZoom(); }}
          title="View full size"
          aria-label="View image full size"
          data-no-pan
        >
          <ZoomIn size={16} />
        </button>
      )}

      {/* Divider + handle */}
      <div
        className={`ps-ba-divider ${dragging ? "dragging" : ""}`}
        style={{ left: `${pos}%` }}
        role="separator"
        aria-valuenow={Math.round(pos)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Before/After comparison slider"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <div className="ps-ba-grip" style={{ borderColor: accent }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// Icon registry
const ICONS: Record<string, LucideIcon> = {
  "building-2": Building2,
  shirt: Shirt,
  package: Package,
  "heart-pulse": HeartPulse,
  "flask-conical": FlaskConical,
  camera: Camera,
  megaphone: Megaphone,
  award: Award,
  palette: Palette,
  "wand-2": Wand2,
  sparkles: Sparkles,
  moon: Moon,
  "graduation-cap": GraduationCap,
};

interface CanvasProps {
  tool: ToolId;
  zoom: number;
  pan: { x: number; y: number };
  setPan: (p: { x: number; y: number }) => void;
  brushColor: string;
  brushSize: number;
  opacity: number;
  strokes: PaintStroke[];
  texts: TextLayer[];
  onAddStroke: (s: Omit<PaintStroke, "id">) => void;
  onAddText: (t: Omit<TextLayer, "id">) => string;
  onUpdateText: (id: string, patch: Partial<TextLayer>) => void;
  onRemoveText: (id: string) => void;
  onRemoveNearby: (xPct: number, yPct: number, radius?: number) => void;
  mode: "design" | "pharma";
  openProject: Project | null;
  onOpenProject: (p: Project) => void;
  onCloseProject: () => void;
  hiddenProjects: Set<number>;
  onToggleProject: (id: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSampleColor: (color: string) => void;
  showRulers: boolean;
  showGuides: boolean;
  showGrid?: boolean;
  showPixelGrid?: boolean;
  snapEnabled?: boolean;
  onCursorMove?: (pos: { x: number; y: number } | null) => void;
  onViewportChange?: (vp: { vpW: number; vpH: number; docW: number; docH: number; scrollX: number; scrollY: number; zoom: number } | null) => void;
  adjustments?: Adjustments;
  channelsFilter?: string; // CSS filter string for RGB channel isolation, applied IN ADDITION to adjustments
  onContextMenu?: (e: { x: number; y: number }) => void;
  textSize: number;
  textColor: string;
  textBold: boolean;
  textItalic: boolean;
  textAlign: "left" | "center" | "right";
  canvasRotation: number; // 0, 90, 180, 270
  brushHardness?: number;
  brushShape?: "round" | "square";
  layerOpacity?: number; // 0-100, applies to all strokes+texts as a group
  layerBlendMode?: string; // CSS mix-blend-mode value
}

export function Canvas(props: CanvasProps) {
  const {
    tool,
    zoom,
    pan,
    setPan,
    brushColor,
    brushSize,
    opacity,
    strokes,
    texts,
    onAddStroke,
    onAddText,
    onUpdateText,
    onRemoveText,
    onRemoveNearby,
    mode,
    openProject,
    onOpenProject,
    onCloseProject,
    hiddenProjects,
    onZoomIn,
    onZoomOut,
    onSampleColor,
    showRulers,
    showGuides,
    showGrid,
    showPixelGrid,
    snapEnabled,
    onCursorMove,
    onViewportChange,
    adjustments,
    channelsFilter,
    onContextMenu,
    textSize,
    textColor,
    textBold,
    textItalic,
    textAlign,
    canvasRotation,
    brushHardness,
    brushShape,
    layerOpacity = 100,
    layerBlendMode = "normal",
  } = props;

  const viewportRef = useRef<HTMLDivElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  // Scroll-tool drag start: records the artboard's scrollTop/scrollLeft at gesture start
  // so dragging moves the native scrollbar (distinct from the Hand tool's transform pan).
  const scrollDragStart = useRef<{ top: number; left: number } | null>(null);
  const lastStrokeTime = useRef(0);
  const [altDown, setAltDown] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  // Live sample preview for eyedropper (color under cursor — null until sampled)
  const [hoverSample, setHoverSample] = useState<string | null>(null);
  const [hoverSampleAt, setHoverSampleAt] = useState<{ x: number; y: number } | null>(null);

  // Marquee selection state (coordinates in % of overlay dimensions)
  const [marqueeRect, setMarqueeRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const marqueeDragStart = useRef<{ sx: number; sy: number } | null>(null);
  const marqueeDragging = useRef(false);
  const [overlayDims, setOverlayDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  // Opening a project replaces the artboard content, so the scroll position from the
  // section list (often 1000px+ down) would land the reader in the middle of the
  // project page, past its title. Start the project at the top and put the list back
  // where it was when the reader returns.
  const listScrollRef = useRef(0);
  // Last scroll offset seen while the section list was on screen. Read on open
  // because by the time the effect runs the content has already been replaced
  // and the browser has clamped scrollTop to the shorter project page.
  const lastListScrollRef = useRef(0);
  useEffect(() => {
    const art = artboardRef.current;
    if (!art) return;
    if (openProject) {
      listScrollRef.current = Math.max(lastListScrollRef.current, art.scrollTop);
      art.scrollTo({ top: 0, left: 0 });
      return;
    }
    // Coming back: the list is shorter than the project page for a frame or two
    // while it re-mounts, so a single scrollTo would clamp. Retry until the
    // content is tall enough (or give up after ~20 frames).
    const target = listScrollRef.current;
    if (target <= 0) return;
    let tries = 0;
    let raf = 0;
    const restore = () => {
      art.scrollTo({ top: target, left: 0 });
      if (art.scrollTop < target - 4 && tries < 20) {
        tries += 1;
        raf = requestAnimationFrame(restore);
      }
    };
    raf = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(raf);
  }, [openProject]);

  // Track alt key for zoom tool
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "Alt") setAltDown(true);
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") setAltDown(false);
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  // Escape key to clear marquee selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && tool === "marquee" && marqueeRect) {
        setMarqueeRect(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tool, marqueeRect]);

  // Brush cursor preview ring (follows mouse when brush/eraser active)
  const [brushCursor, setBrushCursor] = useState<{ x: number; y: number } | null>(null);
  const [brushPressing, setBrushPressing] = useState(false);
  useEffect(() => {
    if (tool !== "brush" && tool !== "eraser") {
      setBrushCursor(null);
      setBrushPressing(false);
      return;
    }
    const onMove = (e: PointerEvent) => {
      // Only show when over the viewport
      const vp = viewportRef.current;
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        setBrushCursor(null);
        return;
      }
      setBrushCursor({ x: e.clientX, y: e.clientY });
    };
    const onDown = (e: PointerEvent) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        setBrushPressing(true);
      }
    };
    const onUp = () => setBrushPressing(false);
    const onLeave = () => {
      setBrushCursor(null);
      setBrushPressing(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [tool]);

  // Track viewport geometry for the Navigator mini-map
  useEffect(() => {
    if (!onViewportChange) return;
    const update = () => {
      const vp = viewportRef.current;
      const art = artboardRef.current;
      if (!vp || !art) return;
      const vpR = vp.getBoundingClientRect();
      const artR = art.getBoundingClientRect();
      onViewportChange({
        vpW: vpR.width,
        vpH: vpR.height,
        docW: art.scrollWidth,
        docH: art.scrollHeight,
        scrollX: art.scrollLeft,
        scrollY: art.scrollTop,
        zoom,
      });
    };
    update();
    const vp = viewportRef.current;
    const art = artboardRef.current;
    const ro = new ResizeObserver(update);
    if (vp) ro.observe(vp);
    if (art) ro.observe(art);
    const onScroll = () => update();
    art?.addEventListener("scroll", onScroll);
    const id = window.setInterval(update, 400);
    return () => {
      ro.disconnect();
      art?.removeEventListener("scroll", onScroll);
      window.clearInterval(id);
    };
  }, [zoom, onViewportChange, openProject, mode]);

  // Keep artboard scroll in sync — the artboard itself scrolls internally.
  // Pan offset moves the artboard within the viewport (for move/zoom feel).
  const scale = zoom / 100;

  // Always open at the top of the artboard. The artboard is its own scroll
  // container, so a browser that restores scroll position (reload / back
  // navigation) can reopen the page part-way down; force it back to 0 and take
  // scroll restoration away from the browser.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const art = artboardRef.current;
    if (art) art.scrollTop = 0;
    window.scrollTo(0, 0);
  }, []);

  // ---- MOVE / HAND: drag to pan (with movement threshold so clicks pass through) ----
  // ---- SCROLL: drag to scroll the artboard's native scrollbar ----
  const onPointerDown = (e: React.PointerEvent) => {
    // On a phone a finger drag over the canvas is a scroll gesture. Let the
    // artboard scroll natively; panning on top of that moved the content twice
    // and left the canvas sitting past the hero with empty board below. The
    // Hand tool still pans by touch when it is picked deliberately.
    if (e.pointerType === "touch" && tool === "move") return;
    if (tool === "scroll") {
      dragStart.current = { x: e.clientX, y: e.clientY, panX: 0, panY: 0 };
      scrollDragStart.current = {
        top: artboardRef.current?.scrollTop ?? 0,
        left: artboardRef.current?.scrollLeft ?? 0,
      };
      return;
    }
    if (tool !== "move" && tool !== "hand") return;
    // Record start; don't begin dragging until movement exceeds threshold.
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (tool === "scroll" && dragStart.current && scrollDragStart.current) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (!draggingRef.current && Math.hypot(dx, dy) > 4) {
        draggingRef.current = true;
        setDragging(true);
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          /* noop */
        }
      }
      if (draggingRef.current && artboardRef.current) {
        // Dragging up moves content up → scrollTop increases (move toward bottom)
        artboardRef.current.scrollTop = Math.max(0, scrollDragStart.current.top - dy);
        artboardRef.current.scrollLeft = Math.max(0, scrollDragStart.current.left - dx);
      }
    } else if (dragStart.current && (tool === "move" || tool === "hand")) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (!draggingRef.current && Math.hypot(dx, dy) > 4) {
        // crossed threshold → start panning, capture pointer
        draggingRef.current = true;
        setDragging(true);
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          /* noop */
        }
      }
      if (draggingRef.current) {
        setPan({ x: dragStart.current.panX + dx, y: dragStart.current.panY + dy });
      }
    }
    // track cursor for HUD
    if (viewportRef.current) {
      const rect = viewportRef.current.getBoundingClientRect();
      const vx = e.clientX - rect.left;
      const vy = e.clientY - rect.top;
      setCursor({ x: vx, y: vy });
      // Convert to artboard-space coordinates (account for pan + zoom)
      // and report to parent for the status bar live coords readout.
      if (onCursorMove) {
        const artX = (vx - pan.x) / scale;
        const artY = (vy - pan.y) / scale;
        onCursorMove({ x: artX, y: artY });
      }
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (draggingRef.current) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    }
    draggingRef.current = false;
    setDragging(false);
    dragStart.current = null;
    scrollDragStart.current = null;
  };

  const onPointerLeave = () => {
    onPointerUp({} as React.PointerEvent);
    setHoverSample(null);
    setHoverSampleAt(null);
    if (onCursorMove) onCursorMove(null);
  };

  // (Zoom click is handled by the overlay's onOverlayClick.)

  // ---- MARQUEE: draw selection rectangle ----
  const onMarqueePointerDown = (e: React.PointerEvent) => {
    if (tool !== "marquee") return;
    const overlay = e.currentTarget as HTMLElement;
    const rect = overlay.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setOverlayDims({ w: rect.width, h: rect.height });
    marqueeDragStart.current = { sx: xPct, sy: yPct };
    marqueeDragging.current = true;
    setMarqueeRect(null); // clear previous selection
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const onMarqueePointerMove = (e: React.PointerEvent) => {
    if (tool !== "marquee" || !marqueeDragging.current || !marqueeDragStart.current) return;
    const overlay = e.currentTarget as HTMLElement;
    const rect = overlay.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setOverlayDims({ w: rect.width, h: rect.height });
    const sx = marqueeDragStart.current.sx;
    const sy = marqueeDragStart.current.sy;
    const x = Math.min(sx, xPct);
    const y = Math.min(sy, yPct);
    const w = Math.abs(xPct - sx);
    const h = Math.abs(yPct - sy);
    setMarqueeRect({ x, y, w, h });
  };

  const onMarqueePointerUp = (e: React.PointerEvent) => {
    if (tool !== "marquee" || !marqueeDragging.current) return;
    marqueeDragging.current = false;
    marqueeDragStart.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    // If selection is too small (< 0.5% in either dimension), clear it
    if (marqueeRect && (marqueeRect.w < 0.5 || marqueeRect.h < 0.5)) {
      setMarqueeRect(null);
    }
  };

  // ---- BRUSH: paint splatters on overlay ----
  const onOverlayPointerDown = (e: React.PointerEvent) => {
    if (tool !== "brush" && tool !== "eraser") return;
    handleBrushAt(e);
  };
  const onOverlayPointerMove = (e: React.PointerEvent) => {
    if (tool !== "brush") return;
    if (e.buttons !== 1) return;
    const now = Date.now();
    if (now - lastStrokeTime.current < 24) return; // throttle
    lastStrokeTime.current = now;
    handleBrushAt(e);
  };
  const handleBrushAt = (e: React.PointerEvent) => {
    const overlay = e.currentTarget as HTMLElement;
    const rect = overlay.getBoundingClientRect();
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;
    // Snap to grid — 50px increments in overlay coordinates.
    // Works whether or not the grid is visible (Photoshop-style: Snap is independent of Grid view).
    if (snapEnabled) {
      const GRID = 50;
      const pxX = e.clientX - rect.left;
      const pxY = e.clientY - rect.top;
      const snappedPxX = Math.round(pxX / GRID) * GRID;
      const snappedPxY = Math.round(pxY / GRID) * GRID;
      x = (snappedPxX / rect.width) * 100;
      y = (snappedPxY / rect.height) * 100;
    }
    if (tool === "eraser") {
      // erase nearest stroke or text within radius (scaled by brush size)
      const radius = Math.max(6, (brushSize / 100) * 14);
      onRemoveNearby(x, y, radius);
      return;
    }
    onAddStroke({
      x,
      y,
      size: brushSize + Math.random() * brushSize * 0.5,
      color: brushColor,
      rotation: Math.random() * 360,
      hardness: brushHardness,
      shape: brushShape,
    });
  };
  // ---- TEXT: click to drop a text layer ----
  // ---- ZOOM: click overlay to zoom in/out ----
  // ---- EYEDROPPER: click overlay to sample a color ----
  const sampleColorAt = (xPct: number, yPct: number): string => {
    // Priority 1: nearest paint stroke within radius
    let bestStroke: { color: string; d: number } | null = null;
    for (const s of strokes) {
      const dx = s.x - xPct;
      const dy = s.y - yPct;
      // Use the stroke size as a generous hit radius (stroke center → edge)
      const radius = Math.max(4, (s.size / 100) * 14);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < radius && (!bestStroke || d < bestStroke.d)) bestStroke = { color: s.color, d };
    }
    if (bestStroke) return bestStroke.color;
    // Priority 2: nearest text layer within radius
    let bestText: { color: string; d: number } | null = null;
    for (const t of texts) {
      const dx = t.x - xPct;
      const dy = t.y - yPct;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 6 && (!bestText || d < bestText.d)) bestText = { color: t.color, d };
    }
    if (bestText) return bestText.color;
    // Priority 3: artboard background (the workspace panel gradient)
    // Sample the CSS var --ps-panel to match the actual artboard bg.
    const panelBg = getComputedStyle(document.documentElement)
      .getPropertyValue("--ps-panel")
      .trim();
    return panelBg || "#1a1a1c";
  };

  const onOverlayClick = (e: React.MouseEvent) => {
    const overlay = e.currentTarget as HTMLElement;
    const rect = overlay.getBoundingClientRect();
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;
    // Snap text drop + eyedropper to grid as well (consistency with brush)
    if (snapEnabled && (tool === "text" || tool === "eyedropper")) {
      const GRID = 50;
      const snappedPxX = Math.round((e.clientX - rect.left) / GRID) * GRID;
      const snappedPxY = Math.round((e.clientY - rect.top) / GRID) * GRID;
      x = (snappedPxX / rect.width) * 100;
      y = (snappedPxY / rect.height) * 100;
    }
    if (tool === "text") {
      const id = onAddText({ x, y, text: "", color: textColor, size: textSize, bold: textBold, italic: textItalic, align: textAlign });
      setEditingTextId(id);
    } else if (tool === "zoom") {
      if (altDown || e.altKey) onZoomOut();
      else onZoomIn();
    } else if (tool === "eyedropper") {
      const sampled = sampleColorAt(x, y);
      onSampleColor(sampled);
    }
  };

  // ---- EYEDROPPER: live hover preview (no commit) ----
  const onOverlayPointerMoveForHover = (e: React.PointerEvent) => {
    if (tool !== "eyedropper") return;
    const overlay = e.currentTarget as HTMLElement;
    const rect = overlay.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverSample(sampleColorAt(x, y));
    setHoverSampleAt({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  // Auto-focus new text input
  useLayoutEffect(() => {
    if (editingTextId) {
      const el = document.querySelector<HTMLInputElement>(
        `[data-text-id="${editingTextId}"]`
      );
      el?.focus();
    }
  }, [editingTextId]);

  // Dragging text layers
  const textDragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const onTextPointerDown = (e: React.PointerEvent, t: TextLayer) => {
    if (tool === "text" || tool === "move") {
      e.stopPropagation();
      textDragRef.current = {
        id: t.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: t.x,
        origY: t.y,
      };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  };
  const onTextPointerMove = (e: React.PointerEvent) => {
    if (!textDragRef.current) return;
    const overlay = document.getElementById("ps-paint-overlay");
    if (!overlay) return;
    const rect = overlay.getBoundingClientRect();
    const dx = ((e.clientX - textDragRef.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - textDragRef.current.startY) / rect.height) * 100;
    onUpdateText(textDragRef.current.id, {
      x: textDragRef.current.origX + dx,
      y: textDragRef.current.origY + dy,
    });
  };
  const onTextPointerUp = (e: React.PointerEvent) => {
    textDragRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const skills: SkillCategory[] = mode === "pharma" ? pharmaSkills : designSkills;
  const visibleProjects = (mode === "pharma"
    ? [] // pharma mode only shows PHAI (both)
    : []
  ).length
    ? []
    : getProjectsForMode(mode, hiddenProjects);

  // Scroll-section helper (used by layer clicks)
  const scrollToSection = useCallback((id: string) => {
    const art = artboardRef.current;
    if (!art) return;
    const el = art.querySelector(`#${id}`) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  // Expose scrollToSection via a ref-like callback through window for LayersPanel? 
  // Actually the parent passes onScrollSection which calls this. We'll wire parent -> here via prop callback.
  // For simplicity, attach to window event.
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      scrollToSection(id);
    };
    window.addEventListener("ps-scroll-section", handler as EventListener);
    return () => window.removeEventListener("ps-scroll-section", handler as EventListener);
  }, [scrollToSection]);

  const cursorClass = `tool-${tool}${dragging ? " dragging" : ""}${altDown ? " alt" : ""}`;

  return (
    <div className="ps-canvas-center">
      {/* Tabs */}
      <div className="ps-canvas-tabs">
        <div
          className={`ps-tab ${!openProject ? "active" : ""}`}
          onClick={() => onCloseProject()}
        >
          <span className={`ps-tab-dot ${strokes.length > 0 || texts.length > 0 ? "dirty" : ""}`} />
          {mode === "design" ? "designer.psd" : "pharma.psd"}
        </div>
        {openProject && (
          <div className="ps-tab active">
            <span className="ps-tab-dot dirty" />
            {openProject.title.split(" ").slice(0, 2).join("-").toLowerCase()}.psd
            <span
              className="ps-tab-close"
              onClick={(e) => {
                e.stopPropagation();
                onCloseProject();
              }}
            >
              ×
            </span>
          </div>
        )}
        <div className="ps-tab" style={{ opacity: 0.5 }}>
          <span className="ps-tab-dot" />
          about.psd
        </div>
      </div>

      {/* Viewport */}
      <div
        ref={viewportRef}
        className={`ps-canvas-viewport ${cursorClass}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerLeave}
        onContextMenu={(e) => {
          if (onContextMenu) {
            e.preventDefault();
            onContextMenu({ x: e.clientX, y: e.clientY });
          }
        }}
      >
        {/* Photoshop-style rulers (top + left) — toggle from View menu */}
        {showRulers && (
          <>
            <div
              className="ps-ruler ps-ruler-top"
              aria-hidden
              style={{
                backgroundPosition: `${pan.x % (10 * scale)}px 0`,
                backgroundSize: `${10 * scale}px 100%`,
              }}
            >
              {Array.from({ length: 80 }).map((_, i) => (
                <span
                  key={i}
                  className="ps-ruler-tick"
                  style={{ left: `${i * 10 * scale + (pan.x % (10 * scale))}px` }}
                >
                  {i % 5 === 0 ? <i className="major" /> : <i className="minor" />}
                  {i % 5 === 0 && (
                    <span className="ps-ruler-label">{i * 10}</span>
                  )}
                </span>
              ))}
            </div>
            <div
              className="ps-ruler ps-ruler-left"
              aria-hidden
              style={{
                backgroundPosition: `0 ${pan.y % (10 * scale)}px`,
                backgroundSize: `100% ${10 * scale}px`,
              }}
            >
              {Array.from({ length: 60 }).map((_, i) => (
                <span
                  key={i}
                  className="ps-ruler-tick v"
                  style={{ top: `${i * 10 * scale + (pan.y % (10 * scale))}px` }}
                >
                  {i % 5 === 0 ? <i className="major" /> : <i className="minor" />}
                  {i % 5 === 0 && (
                    <span className="ps-ruler-label">{i * 10}</span>
                  )}
                </span>
              ))}
            </div>
            <span className="ps-ruler-corner" aria-hidden />
          </>
        )}

        {/* Artboard wrapper handles pan + zoom transform */}
        <div
          className="ps-artboard-wrap"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale}) rotate(${canvasRotation}deg)`,
          }}
        >
          <div
            ref={artboardRef}
            className={`ps-artboard tool-${tool} ps-scroll`}
            onScroll={(e) => {
              const top = (e.target as HTMLElement).scrollTop;
              setShowScrollTop(top > 300);
              if (!openProject) lastListScrollRef.current = top;
            }}
            style={{
              transformOrigin: "0 0",
            }}
          >
            <div
              className="ps-artboard-content"
              data-no-pan
              data-channels-filter={channelsFilter ?? "none"}
              style={(() => {
                const adj = adjustments ? adjustmentsToFilter(adjustments) : null;
                const ch = channelsFilter && channelsFilter !== "none" ? channelsFilter : null;
                const parts = [adj && adj !== "none" ? adj : null, ch].filter(Boolean);
                return parts.length ? { filter: parts.join(" ") } : undefined;
              })()}
            >
              {openProject ? (
                <ProjectDetail
                  project={openProject}
                  onBack={onCloseProject}
                />
              ) : (
                <PortfolioContent
                  mode={mode}
                  skills={skills}
                  projects={visibleProjects}
                  onOpenProject={onOpenProject}
                />
              )}
            </div>

            {/* Paint overlay — captures brush/text/eraser/zoom/eyedropper/marquee when active */}
            <div
              id="ps-paint-overlay"
              className={`ps-paint-overlay ${
                tool === "brush" || tool === "text" || tool === "eraser" || tool === "zoom" || tool === "eyedropper" || tool === "marquee"
                  ? "active"
                  : ""
              }`}
              onPointerDown={(e) => {
                if (tool === "brush" || tool === "eraser") onOverlayPointerDown(e);
                if (tool === "marquee") onMarqueePointerDown(e);
              }}
              onPointerMove={(e) => {
                onOverlayPointerMove(e);
                onOverlayPointerMoveForHover(e);
                if (tool === "marquee") onMarqueePointerMove(e);
              }}
              onPointerUp={(e) => {
                if (tool === "marquee") onMarqueePointerUp(e);
              }}
              onPointerLeave={() => {
                setHoverSample(null);
                setHoverSampleAt(null);
                if (tool === "marquee" && marqueeDragging.current) {
                  marqueeDragging.current = false;
                  marqueeDragStart.current = null;
                }
              }}
              onClick={(e) => {
                if (tool === "marquee") {
                  // Clicking without dragging on an existing selection → deselect
                  if (marqueeRect) setMarqueeRect(null);
                  return;
                }
                onOverlayClick(e);
              }}
              style={{
                cursor:
                  tool === "brush"
                    ? "crosshair"
                    : tool === "text"
                      ? "text"
                      : tool === "eraser"
                        ? "cell"
                        : tool === "zoom"
                          ? altDown
                            ? "zoom-out"
                            : "zoom-in"
                          : tool === "eyedropper"
                            ? "crosshair"
                            : tool === "marquee"
                              ? "crosshair"
                              : "default",
              }}
            >
              {/* Wrap user edits (strokes + texts) in a "Canvas Edits" layer group so the
                  LayersPanel opacity + blend-mode controls apply to the whole group, like real Photoshop. */}
              <div
                className="ps-edits-layer"
                style={{
                  opacity: layerOpacity / 100,
                  mixBlendMode: layerBlendMode as React.CSSProperties["mixBlendMode"],
                }}
              >
              {/* Render paint strokes */}
              {strokes.map((s) => {
                const hardness = s.hardness ?? 60;
                const shape = s.shape ?? "round";
                const blurPx = (100 - hardness) / 25; // 0% hard → 4px blur, 100% → 0px
                const radius =
                  shape === "square"
                    ? "8%"
                    : `${48 + Math.sin(s.rotation) * 4}% ${52 - Math.sin(s.rotation) * 4}% ${63 + Math.cos(s.rotation) * 3}% ${37 - Math.cos(s.rotation) * 3}% / ${41 + Math.cos(s.rotation) * 4}% ${44 - Math.cos(s.rotation) * 4}% ${56 + Math.sin(s.rotation) * 3}% ${59 - Math.sin(s.rotation) * 3}%`;
                return (
                  <motion.div
                    key={s.id}
                    className="ps-stroke"
                    style={{
                      left: `${s.x}%`,
                      top: `${s.y}%`,
                      width: s.size,
                      height: s.size,
                      background: s.color,
                      opacity: opacity / 100,
                      transform: `translate(-50%, -50%) rotate(${s.rotation}deg)`,
                      borderRadius: radius,
                      filter: blurPx > 0.1 ? `blur(${blurPx}px)` : "none",
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: opacity / 100 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  />
                );
              })}

              {/* Render text layers */}
              {texts.map((t) => (
                <div
                  key={t.id}
                  className="ps-text-layer"
                  style={{
                    left: `${t.x}%`,
                    top: `${t.y}%`,
                    color: t.color,
                    fontSize: t.size,
                    fontWeight: t.bold ? 700 : 400,
                    fontStyle: t.italic ? "italic" : "normal",
                    textAlign: t.align ?? "left",
                  }}
                >
                  {editingTextId === t.id ? (
                    <input
                      data-text-id={t.id}
                      className="ps-text-layer-input"
                      style={{
                        color: t.color,
                        fontSize: t.size,
                        fontWeight: t.bold ? 700 : 400,
                        fontStyle: t.italic ? "italic" : "normal",
                        textAlign: t.align ?? "left",
                      }}
                      value={t.text}
                      placeholder="type…"
                      onChange={(e) =>
                        onUpdateText(t.id, { text: e.target.value })
                      }
                      onBlur={() => {
                        if (!t.text.trim()) onRemoveText(t.id);
                        setEditingTextId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === "Escape") {
                          (e.target as HTMLInputElement).blur();
                        }
                      }}
                    />
                  ) : (
                    <div
                      className="ps-text-layer-display"
                      style={{
                        color: t.color,
                        fontSize: t.size,
                        fontWeight: t.bold ? 700 : 400,
                        fontStyle: t.italic ? "italic" : "normal",
                        textAlign: t.align ?? "left",
                      }}
                      onPointerDown={(e) => onTextPointerDown(e, t)}
                      onPointerMove={onTextPointerMove}
                      onPointerUp={onTextPointerUp}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setEditingTextId(t.id);
                      }}
                    >
                      {t.text || "…"}
                    </div>
                  )}
                </div>
              ))}
              </div>

              {/* Marquee selection — marching ants SVG */}
              {tool === "marquee" && marqueeRect && (
                <svg
                  className="ps-marquee-selection"
                  style={{
                    left: `${marqueeRect.x}%`,
                    top: `${marqueeRect.y}%`,
                    width: `${marqueeRect.w}%`,
                    height: `${marqueeRect.h}%`,
                  }}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <rect
                    x="0.5"
                    y="0.5"
                    width="99"
                    height="99"
                    className="ps-marquee-rect-white"
                  />
                  <rect
                    x="0.5"
                    y="0.5"
                    width="99"
                    height="99"
                    className="ps-marquee-rect-black"
                  />
                </svg>
              )}
              {tool === "marquee" && marqueeRect && (
                <div
                  className="ps-marquee-info"
                  style={{
                    left: `${marqueeRect.x + marqueeRect.w / 2}%`,
                    top: `${marqueeRect.y + marqueeRect.h + 0.5}%`,
                  }}
                >
                  {Math.round((marqueeRect.w / 100) * overlayDims.w)} × {Math.round((marqueeRect.h / 100) * overlayDims.h)}px
                </div>
              )}
            </div>

            {/* Scroll to top button — enhanced with Framer Motion */}
            <AnimatePresence>
              {showScrollTop && (
                <motion.button
                  key="scroll-top"
                  className="ps-scroll-top ps-scroll-top-enhanced"
                  onClick={() => {
                    artboardRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  title="Scroll to top"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ArrowUp size={16} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Corner crop marks (registration marks) */}
        <div className="ps-crop-marks" aria-hidden>
          <span className="ps-crop-mark tl" />
          <span className="ps-crop-mark tr" />
          <span className="ps-crop-mark bl" />
          <span className="ps-crop-mark br" />
        </div>

        {/* Center guides (toggle from View menu) */}
        {showGuides && (
          <div className="ps-guides" aria-hidden>
            <span className="ps-guide-v" />
            <span className="ps-guide-h" />
          </div>
        )}

        {/* Canvas grid overlay — configurable 50px spacing */}
        {showGrid && (
          <div className="ps-canvas-grid" aria-hidden />
        )}

        {/* Pixel grid overlay — auto-shows when zoom > 200% OR user toggled on */}
        {(showPixelGrid || zoom >= 200) && (
          <div
            className={`ps-pixel-grid ${showPixelGrid ? "forced" : ""}`}
            aria-hidden
            style={{
              backgroundSize: `${Math.max(8, 8 * (zoom / 100))}px ${Math.max(8, 8 * (zoom / 100))}px`,
              opacity: Math.min(0.5, 0.2 + (zoom - 200) / 600),
            }}
          />
        )}

        {/* HUD */}
        <div className="ps-canvas-hud">
          <div className="ps-hud-chip accent">
            {tool === "move" && "Drag to pan"}
            {tool === "hand" && "Drag to pan"}
            {tool === "scroll" && "Drag to scroll · wheel always works"}
            {tool === "zoom" && (altDown ? "Alt+Click: zoom out" : "Click: zoom in")}
            {tool === "brush" && "Drag to paint ✦"}
            {tool === "eraser" && "Click to erase nearest"}
            {tool === "text" && "Click to add text"}
            {tool === "marquee" && marqueeRect ? `${Math.round((marqueeRect.w / 100) * overlayDims.w)} × ${Math.round((marqueeRect.h / 100) * overlayDims.h)}px` : tool === "marquee" ? "Drag to select · Esc to deselect" : ""}
            {tool === "eyedropper" && "Click to sample color"}
          </div>
          <div className="ps-hud-chip">{Math.round(zoom)}%</div>
          {cursor && (
            <div className="ps-hud-chip">
              {Math.round(cursor.x)}, {Math.round(cursor.y)}
            </div>
          )}
          {snapEnabled && (
            <div className="ps-hud-chip snap" title="Snap to grid enabled">
              <span className="ps-hud-snap-dot" /> Snap
            </div>
          )}
        </div>

        {/* Floating eyedropper cursor info chip — follows the cursor */}
        {tool === "eyedropper" && hoverSample && hoverSampleAt && (
          <div
            className="ps-eyedropper-chip"
            style={{
              transform: `translate(${hoverSampleAt.x + 18}px, ${hoverSampleAt.y + 18}px)`,
            }}
          >
            <span
              className="ps-eyedropper-swatch"
              style={{ background: hoverSample }}
            />
            <span className="ps-eyedropper-hex">{hoverSample}</span>
            <Pipette size={11} />
          </div>
        )}
      </div>

      {/* Brush / Eraser cursor preview ring (fixed, follows pointer) */}
      {brushCursor && (tool === "brush" || tool === "eraser") && (
        <div
          className={`ps-brush-cursor ${brushPressing ? "pressing" : ""} ${snapEnabled ? "snapping" : ""}`}
          style={{
            left: brushCursor.x,
            top: brushCursor.y,
            width: brushSize,
            height: brushSize,
            borderColor: tool === "eraser" ? "#ef4444" : undefined,
          }}
          aria-hidden
        >
          {snapEnabled && (
            <span className="ps-brush-cursor-snap" aria-hidden />
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
//  PORTFOLIO CONTENT (intro / projects / skills / contact)
// ============================================================

function getProjectsForMode(mode: "design" | "pharma", hidden: Set<number>) {
  return allProjects.filter(
    (p) => (p.mode === "both" || p.mode === mode) && !hidden.has(p.id)
  );
}

function PortfolioContent({
  mode,
  skills,
  projects,
  onOpenProject,
}: {
  mode: "design" | "pharma";
  skills: SkillCategory[];
  projects: Project[];
  onOpenProject: (p: Project) => void;
}) {
  return (
    <>
      {/* HERO / INTRO */}
      <section className="ps-hero" id="intro">
        <div className="ps-hero-glow g1" />
        <div className="ps-hero-glow g2" />
        <motion.div
          className="ps-hero-tag"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Sparkles size={12} />
          {mode === "design" ? "Graphic Designer · 4+ years" : "PharmD Student · Cairo University"}
        </motion.div>
        <motion.h1
          className="ps-hero-name ps-hero-name-typed"
          initial="hidden"
          animate="visible"
        >
          {/* Character-by-character typing animation for "Abdullah Emad" */}
          {("Abdullah ").split("").map((ch, i) => (
            <motion.span
              key={`first-${i}`}
              className="ps-hero-char"
              variants={{
                hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
                visible: { opacity: 1, y: 0, filter: "blur(0px)" },
              }}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.35, ease: "easeOut" }}
            >
              {ch}
            </motion.span>
          ))}
          <span className="accent ps-hero-accent-wrap">
            {"Emad".split("").map((ch, i) => (
              <motion.span
                key={`accent-${i}`}
                className="ps-hero-char ps-hero-char-accent"
                variants={{
                  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    color: "var(--ps-accent)",
                  },
                }}
                transition={{ delay: 0.1 + ("Abdullah ".length + i) * 0.06, duration: 0.35, ease: "easeOut" }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
          {/* Gradient sweep overlay — reveals after all chars typed */}
          <motion.span
            className="ps-hero-gradient-overlay"
            aria-hidden
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{
              delay: 0.1 + ("Abdullah Emad".length) * 0.06 + 0.15,
              duration: 0.6,
              ease: "easeOut",
            }}
          />
        </motion.h1>
        <motion.div
          className="ps-hero-role"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
        >
          {mode === "design"
            ? "Graphic Designer from Egypt · Social Media · Packaging · T-Shirts"
            : "PharmD Student combining the precision of science with the creativity of design"}
        </motion.div>
        <motion.p
          className="ps-hero-bio"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
        >
          {profile.bio}
        </motion.p>
        <motion.div
          className="ps-hero-meta"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="ps-meta-chip">
            <MapPin size={12} /> {profile.location}
          </span>
          {profile.specialties.map((s) => (
            <span key={s} className="ps-meta-chip">
              <Wand2 size={12} /> {s}
            </span>
          ))}
        </motion.div>
        <motion.div
          className="ps-hero-cta"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38 }}
        >
          <a
            className="ps-cta-btn ps-cta-primary"
            href="/Abdullah-Emad-CV.pdf"
            download="Abdullah-Emad-CV.pdf"
            title="Download my CV (PDF)"
          >
            <Download size={16} />
            <span>Download CV</span>
            <span className="ps-cta-badge">PDF</span>
          </a>
          <a
            className="ps-cta-btn ps-cta-ghost"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("contact");
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            title="Jump to contact section"
          >
            <Mail size={15} />
            <span>Get in touch</span>
          </a>
        </motion.div>
      </section>

      {/* PROJECTS */}
      <section className="ps-section" id="projects">
        <div className="ps-section-head">
          <span>Projects</span>
          <span className="line" />
          <span>{projects.length} layers</span>
        </div>
        <h2 className="ps-section-title">
          {mode === "design" ? "Selected Work" : "Healthcare Media Work"}
        </h2>
        <p className="ps-section-sub">
          {mode === "design"
            ? "Brand identities, social campaigns, apparel, and packaging — built across 4 years of freelance and organizational work."
            : "Health-awareness campaigns, event media coverage, and pharmaceutical communication — where design meets science."}
        </p>
        <div className="ps-projects-grid">
          <AnimatePresence mode="popLayout">
            {projects.map((p, i) => {
              const Icon = ICONS[p.icon] ?? Building2;
              return (
                <motion.div
                  key={p.id}
                  id={`proj-card-${p.id}`}
                  className="ps-project-card ps-project-card-enhanced"
                  onClick={() => onOpenProject(p)}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 200, damping: 22 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  style={{ "--card-accent": p.accent } as CSSProperties}
                >
                  {/* Shimmer overlay — sweeps diagonally on hover */}
                  <div className="ps-project-card-shimmer" aria-hidden />
                  {/* Accent glow border effect */}
                  <div
                    className="ps-project-card-glow-border"
                    style={{ borderColor: p.accent }}
                    aria-hidden
                  />
                  <div
                    className={`ps-project-cover ${p.cover ? "has-image" : ""}`}
                    style={{ background: p.bg }}
                  >
                    {p.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.cover}
                        srcSet={srcSet(p.cover)}
                        sizes={COVER_SIZES}
                        fetchPriority={i === 0 ? "high" : "auto"}
                        alt={p.title}
                        className="ps-project-cover-img"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    )}
                    <div className="ps-project-cover-grid" />
                    <div className="ps-project-cover-overlay" />
                    <div className="ps-project-cover-tag">{p.year}</div>
                    <div className="ps-project-cover-icon">
                      <Icon size={26} />
                    </div>
                  </div>
                  <div className="ps-project-body">
                    <div className="ps-project-title">{p.title}</div>
                    <div className="ps-project-meta">
                      <span>{p.category}</span>
                      <span>·</span>
                      <span>{p.client}</span>
                    </div>
                    <div className="ps-project-desc">{p.description}</div>
                    <div className="ps-project-tools">
                      {p.tools.map((t) => (
                        <span key={t} className="ps-tool-chip">{t}</span>
                      ))}
                    </div>
                    <div className="ps-project-open-hint">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        {projects.length === 0 && (
          <div className="ps-empty" style={{ marginTop: 24 }}>
            No visible projects — toggle layers in the right panel to bring them back.
          </div>
        )}
      </section>

      {/* SKILLS */}
      <section className="ps-section" id="skills">
        <div className="ps-section-head">
          <span>Skills & Expertise</span>
          <span className="line" />
        </div>
        <h2 className="ps-section-title">Toolbox</h2>
        <p className="ps-section-sub">
          The tools and disciplines I reach for every day.
        </p>
        <div className="ps-skills-grid">
          {skills.map((cat, ci) => {
            const Icon = ICONS[cat.icon] ?? Palette;
            return (
              <motion.div
                key={cat.title}
                className="ps-skill-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: ci * 0.08 }}
              >
                <div className="ps-skill-card-head">
                  <Icon size={14} /> {cat.title}
                </div>
                {cat.skills.map((s, si) => (
                  <motion.div
                    key={s.name}
                    className="ps-skill-row"
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: si * 0.05, duration: 0.4 }}
                  >
                    <div className="ps-skill-name">
                      <span>{s.name}</span>
                      <motion.span
                        className="pct"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: si * 0.05 + 0.2 }}
                      >
                        {s.level}%
                      </motion.span>
                    </div>
                    <div className="ps-skill-bar">
                      <motion.div
                        className="ps-skill-bar-fill"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${s.level}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: si * 0.08 + 0.15, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CONTACT */}
      <section className="ps-section" id="contact">
        <div className="ps-section-head">
          <span>Contact</span>
          <span className="line" />
        </div>
        <h2 className="ps-section-title">Let's make something</h2>
        <p className="ps-section-sub">
          Available for freelance design work, collaborations, and pharma-media projects.
        </p>
        <div className="ps-contact-grid">
          <a className="ps-contact-card" href={`mailto:${contact.email}`}>
            <div className="ps-contact-icon"><Mail size={18} /></div>
            <div>
              <div className="ps-contact-label">Email</div>
              {/* Break the address at the @ when the card is narrow, instead of
                  splitting a word in half (word-break: break-all did that). */}
              <div className="ps-contact-value">{contact.email.split("@")[0]}@<wbr />{contact.email.split("@")[1]}</div>
            </div>
          </a>
          <a className="ps-contact-card" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
            <div className="ps-contact-icon"><Phone size={18} /></div>
            <div>
              <div className="ps-contact-label">Phone</div>
              <div className="ps-contact-value">{contact.phone}</div>
            </div>
          </a>
          <a className="ps-contact-card" href={contact.instagram} target="_blank" rel="noreferrer">
            <div className="ps-contact-icon"><Instagram size={18} /></div>
            <div>
              <div className="ps-contact-label">Instagram</div>
              <div className="ps-contact-value">{contact.instagramHandle}</div>
            </div>
          </a>
          <a className="ps-contact-card" href={contact.linkedin} target="_blank" rel="noreferrer">
            <div className="ps-contact-icon"><Linkedin size={18} /></div>
            <div>
              <div className="ps-contact-label">LinkedIn</div>
              <div className="ps-contact-value">{contact.linkedinHandle}</div>
            </div>
          </a>
          <a
            className="ps-contact-card ps-contact-card-cv"
            href="/Abdullah-Emad-CV.pdf"
            download="Abdullah-Emad-CV.pdf"
            title="Download my CV (PDF)"
          >
            <div className="ps-contact-icon"><Download size={18} /></div>
            <div>
              <div className="ps-contact-label">Curriculum Vitae</div>
              <div className="ps-contact-value">Download CV (PDF)</div>
            </div>
          </a>
        </div>
      </section>
    </>
  );
}

// ============================================================
//  PROJECT DETAIL (with timeline in EXACT order)
// ============================================================

function ProjectDetail({
  project,
  onBack,
}: {
  project: Project;
  onBack: () => void;
}) {
  const Icon = ICONS[project.icon] ?? Building2;
  // Lightbox state for the per-event gallery
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number; evName: string } | null>(null);

  const openLightbox = (images: string[], index: number, evName: string) => {
    setLightbox({ images, index, evName });
  };
  const closeLightbox = () => setLightbox(null);
  const prevImage = () => setLightbox((lb) => (lb ? { ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length } : null));
  const nextImage = () => setLightbox((lb) => (lb ? { ...lb, index: (lb.index + 1) % lb.images.length } : null));

  // Keyboard nav for lightbox
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") prevImage();
      else if (e.key === "ArrowRight") nextImage();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div className="ps-detail">
      <div className="ps-detail-back" onClick={onBack} data-no-pan>
        <ArrowLeft size={13} /> Back to workspace
      </div>

      <div className="ps-detail-hero" id="p-detail-hero">
        <div
          className={`ps-detail-icon ${project.cover ? "has-image" : ""}`}
          style={{ background: project.bg }}
        >
          {project.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.cover}
              alt={project.title}
              className="ps-detail-icon-img"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              draggable={false}
             loading="lazy" decoding="async" />
          )}
          <div className="ps-detail-icon-fg">
            <Icon size={30} />
          </div>
        </div>
        <div>
          <h1 className="ps-detail-title">{project.title}</h1>
          <div className="ps-detail-cat">
            {project.category} · {project.year} · {project.client}
          </div>
        </div>
      </div>

      <div className="ps-detail-meta-row" id="p-detail-meta">
        <div className="item">
          <span className="label">Category</span>
          <span className="value">{project.category}</span>
        </div>
        <div className="item">
          <span className="label">Client</span>
          <span className="value">{project.client}</span>
        </div>
        <div className="item">
          <span className="label">Year</span>
          <span className="value">{project.year}</span>
        </div>
        <div className="item">
          <span className="label">Tools</span>
          <span className="value">{project.tools.join(", ")}</span>
        </div>
      </div>

      {/* Image-led projects (no timeline) get their picture shown whole and
          full width, with the description directly under it. */}
      {project.cover && (!project.timeline || project.timeline.length === 0) && (
        <figure className="ps-detail-cover" data-no-pan>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.cover}
            alt={project.title}
            className="ps-detail-cover-img"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </figure>
      )}

      {project.cover && project.timeline && project.timeline.length > 0 && (
        <div className="ps-detail-ba-wrap" data-no-pan>
          <div className="ps-section-head" style={{ marginTop: 8 }}>
            <span>Before / After</span>
            <span className="line" />
            <span>Drag to compare</span>
          </div>
          <BeforeAfterSlider
            src={project.cover}
            alt={project.title ?? ""}
            accent={project.accent}
            onZoom={() => openLightbox([project.cover ?? ""], 0, project.title ?? "")}
          />
          <p className="ps-ba-hint">
            The raw grayscale plate (left) vs the final color-grade (right) — drag the handle to see how the cover came together.
          </p>
        </div>
      )}

      <div id="p-detail-body">
        <p className="ps-detail-desc">{project.description}</p>
        <div className="ps-detail-process">
          <strong style={{ color: "var(--ps-accent)" }}>Process · </strong>
          {project.process}
        </div>
      </div>

      {project.timeline && project.timeline.length > 0 && (
        <>
          <div className="ps-section-head" style={{ marginTop: 30 }}>
            <span>Season Timeline</span>
            <span className="line" />
            <span>{project.timeline.length} events</span>
          </div>
          <h2 className="ps-section-title" style={{ fontSize: 28 }}>
            The full journey — in order
          </h2>
          <div className="ps-timeline">
            <div className="ps-timeline-line" />
            {project.timeline.map((ev, i) => {
              const EvIcon = ICONS[ev.icon ?? "sparkles"] ?? Sparkles;
              const evAccent = ev.accent ?? "var(--ps-accent)";
              return (
                <motion.div
                  key={ev.name}
                  id={`p-sub-${i}`}
                  className="ps-timeline-item ps-timeline-item-enhanced"
                  initial={{ opacity: 0, x: -24, scale: 0.97 }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: i * 0.1, type: "spring", stiffness: 180, damping: 22 }}
                  whileHover={{ scale: 1.01, x: 4 }}
                >
                  <div
                    className="ps-timeline-dot"
                    style={{ background: evAccent, boxShadow: `0 0 14px ${evAccent}` }}
                  />
                  <motion.div
                    className="ps-timeline-card ps-timeline-card-enhanced"
                    style={{ "--ev-accent": evAccent } as CSSProperties}
                    initial={{ borderColor: "transparent" }}
                    whileInView={{
                      borderLeftColor: evAccent,
                    }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 + 0.2, duration: 0.4 }}
                  >
                    {/* Colored accent left border bar */}
                    <div
                      className="ps-timeline-card-left-bar"
                      style={{ background: evAccent }}
                      aria-hidden
                    />
                    <div className="ps-timeline-num">
                      {String(i + 1).padStart(2, "0")} / {String(project.timeline!.length).padStart(2, "0")}
                    </div>
                    {ev.image && (
                      <div className="ps-timeline-thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ev.image}
                          srcSet={srcSet(ev.image)}
                          sizes={TIMELINE_SIZES}
                          alt={ev.name}
                          onError={(e) => { e.currentTarget.style.display = "none"; }}
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                        />
                        <div
                          className="ps-timeline-thumb-tint"
                          style={{
                            background: `linear-gradient(180deg, transparent 30%, ${evAccent}cc 100%)`,
                          }}
                        />
                        <div className="ps-timeline-thumb-num">
                          {String(i + 1).padStart(2, "0")}
                        </div>
                        {ev.date && (
                          <div className="ps-timeline-thumb-date">{ev.date}</div>
                        )}
                      </div>
                    )}
                    <div className="ps-timeline-head">
                      <span
                        className="ps-timeline-icon"
                        style={{
                          background: `linear-gradient(135deg, ${evAccent}, ${evAccent}aa)`,
                          boxShadow: `0 4px 14px ${evAccent}55`,
                        }}
                      >
                        <EvIcon size={16} />
                      </span>
                      <div className="ps-timeline-name">
                        {ev.name}
                        {ev.date && !ev.image && (
                          <span className="ps-timeline-date">{ev.date}</span>
                        )}
                        <span className="ps-timeline-tag">{ev.tag}</span>
                      </div>
                    </div>
                    <div className="ps-timeline-desc">{ev.description}</div>
                    <div className="ps-timeline-process">{ev.process}</div>
                    {ev.deliverables && ev.deliverables.length > 0 && (
                      <div className="ps-timeline-deliverables ps-timeline-deliverables-enhanced">
                        <span className="ps-tl-deliv-label">Deliverables</span>
                        {ev.deliverables.map((d) => (
                          <motion.span
                            key={d}
                            className="ps-tl-deliv-chip ps-tl-deliv-chip-visual"
                            style={{ "--chip-accent": evAccent } as CSSProperties}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            whileHover={{ scale: 1.1, y: -1 }}
                          >
                            <span className="ps-tl-deliv-chip-dot" style={{ background: evAccent }} aria-hidden />
                            {d}
                          </motion.span>
                        ))}
                      </div>
                    )}
                    {ev.gallery && ev.gallery.length > 1 && (
                      <div className="ps-tl-gallery" data-no-pan>
                        <span className="ps-tl-gallery-label">
                          <Images size={11} /> Gallery · {ev.gallery.length} photos
                        </span>
                        <div className="ps-tl-gallery-strip">
                          {ev.gallery.map((g, gi) => (
                            <button
                              key={gi}
                              type="button"
                              className={`ps-tl-gallery-thumb ${gi === 0 ? "primary" : ""}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                openLightbox(ev.gallery!, gi, ev.name);
                              }}
                              aria-label={`View ${ev.name} photo ${gi + 1} of ${ev.gallery!.length}`}
                              title={`Photo ${gi + 1} / ${ev.gallery!.length}`}
                            >
                              <img
                                src={g}
                                srcSet={srcSet(g)}
                                sizes="180px"
                                alt={`${ev.name} — photo ${gi + 1}`}
                                onError={(e) => { e.currentTarget.style.display = "none"; }}
                                draggable={false}
                                loading="lazy"
                                decoding="async"
                              />
                              <span className="ps-tl-gallery-thumb-num">{gi + 1}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {/* Lightbox — fullscreen image viewer with keyboard nav + prev/next */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="ps-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={`${lightbox.evName} photo gallery`}
          >
            <button
              type="button"
              className="ps-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close gallery"
            >
              <X size={18} />
            </button>
            <button
              type="button"
              className="ps-lightbox-nav ps-lightbox-prev"
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} />
            </button>
            <motion.img
              key={lightbox.index}
              src={lightbox.images[lightbox.index]}
              alt={`${lightbox.evName} — photo ${lightbox.index + 1}`}
              className="ps-lightbox-img"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 26, mass: 0.7 }}
              draggable={false}
            />
            <button
              type="button"
              className="ps-lightbox-nav ps-lightbox-next"
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              aria-label="Next photo"
            >
              <ChevronRight size={22} />
            </button>
            <div className="ps-lightbox-meta" onClick={(e) => e.stopPropagation()}>
              <span className="ps-lightbox-title">{lightbox.evName}</span>
              <span className="ps-lightbox-counter">
                {lightbox.index + 1} / {lightbox.images.length}
              </span>
            </div>
            {lightbox.images.length > 1 && (
              <div className="ps-lightbox-thumbs" onClick={(e) => e.stopPropagation()}>
                {lightbox.images.map((img, gi) => (
                  <button
                    key={gi}
                    type="button"
                    className={`ps-lightbox-thumb ${gi === lightbox.index ? "active" : ""}`}
                    onClick={() => setLightbox((lb) => (lb ? { ...lb, index: gi } : null))}
                    aria-label={`Go to photo ${gi + 1}`}
                    aria-current={gi === lightbox.index}
                  >
                    <img src={img} alt="" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
