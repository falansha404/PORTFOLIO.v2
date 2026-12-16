"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PanelRight as PanelRightIcon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useTool, type ToolId } from "@/hooks/useTool";
import { useZoom } from "@/hooks/useZoom";
import { useCanvasStore } from "@/hooks/useCanvasStore";
import { useSound } from "@/hooks/useSound";
import { projects, brushColors, contact, type Project } from "@/lib/data";
import { BootSplash } from "./BootSplash";
import { MenuBar } from "./MenuBar";
import { Toolbar } from "./Toolbar";
import { OptionsBar } from "./OptionsBar";
import { Canvas } from "./Canvas";
import { LayersPanel } from "./LayersPanel";
import { Swatches } from "./Swatches";
import { StatusBar } from "./StatusBar";
import { PSToasts, showToast } from "./PSToasts";
import dynamic from "next/dynamic";
const HelpModal = dynamic(() => import("./HelpModal").then((m) => m.HelpModal), { ssr: false });
const ContentGuide = dynamic(() => import("./ContentGuide").then((m) => m.ContentGuide), { ssr: false });
import { Navigator } from "./Navigator";
import { AdjustmentsPanel, defaultAdjustments, type Adjustments } from "./AdjustmentsPanel";
import { ChannelsPanel } from "./ChannelsPanel";
import { HistoryPanel } from "./HistoryPanel";
import { ContextMenu } from "./ContextMenu";
import { WelcomeDialog, isWelcomeDismissed } from "./WelcomeDialog";
const AboutDialog = dynamic(() => import("./AboutDialog").then((m) => m.AboutDialog), { ssr: false });
const AdminGuideDialog = dynamic(() => import("./AdminGuideDialog").then((m) => m.AdminGuideDialog), { ssr: false });

export function PhotoshopUI() {
  const { swatch, setSwatch, swatches, dark, toggleDark } = useTheme();
  const { activeTool, setActiveTool } = useTool("move");
  const { zoom, setZoom, zoomIn, zoomOut, reset } = useZoom(100);
  const { enabled: soundEnabled, play: playSound, toggle: toggleSound } = useSound();
  const {
    strokes,
    texts,
    pan,
    setPan,
    history,
    addStroke,
    addText,
    updateText,
    removeText,
    removeNearby,
    undo,
    jumpTo,
    clearAll,
    resetView,
    saveNow,
    loadFromStorage,
  } = useCanvasStore();

  const [booted, setBooted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isPhone, setIsPhone] = useState(false);

  useEffect(() => {
    setIsPhone(window.matchMedia("(max-width: 820px)").matches);
    setMounted(true);
  }, []);

  // On phones the server-rendered hero is already on screen, so the workspace takes
  // over as soon as it mounts instead of waiting behind the boot splash. Wider
  // screens keep the splash, because the desktop artboard is inset by the toolbars
  // and the static hero cannot match it without a layout jump.
  useEffect(() => {
    if (!mounted || !isPhone) return;
    setBooted(true);
    const root = document.documentElement;
    root.classList.add("app-mounted", "hero-instant");
    const t = window.setTimeout(() => root.classList.remove("hero-instant"), 1600);
    return () => {
      window.clearTimeout(t);
      root.classList.remove("app-mounted", "hero-instant");
    };
  }, [mounted, isPhone]);
  const [mode, setMode] = useState<"design" | "pharma">("design");
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [hiddenProjects, setHiddenProjects] = useState<Set<number>>(new Set());
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [brushColor, setBrushColor] = useState(brushColors[0]);
  const [sampledColors, setSampledColors] = useState<string[]>([]);
  const [textSize, setTextSize] = useState(18);
  const [textColor, setTextColor] = useState(brushColors[0]);
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);
  const [textAlign, setTextAlignState] = useState<"left" | "center" | "right">("left");
  const [brushSize, setBrushSize] = useState(28);
  const [opacity, setOpacity] = useState(90);
  const [brushHardness, setBrushHardness] = useState(60); // 0-100
  const [brushShape, setBrushShape] = useState<"round" | "square">("round");
  const [helpOpen, setHelpOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [adminGuideOpen, setAdminGuideOpen] = useState(false);
  // Dialogs are code-split: mount them on first open, then keep them mounted so
  // their exit animations still play.
  const [everOpened, setEverOpened] = useState({ help: false, guide: false, about: false, admin: false });
  useEffect(() => {
    setEverOpened((e) => {
      const next = {
        help: e.help || helpOpen,
        guide: e.guide || guideOpen,
        about: e.about || aboutOpen,
        admin: e.admin || adminGuideOpen,
      };
      return next.help === e.help && next.guide === e.guide && next.about === e.about && next.admin === e.admin ? e : next;
    });
  }, [helpOpen, guideOpen, aboutOpen, adminGuideOpen]);
  const [showRulers, setShowRulers] = useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showPixelGrid, setShowPixelGrid] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [viewport, setViewport] = useState<{ vpW: number; vpH: number; docW: number; docH: number; scrollX: number; scrollY: number; zoom: number } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [adjustments, setAdjustments] = useState<Adjustments>(defaultAdjustments);
  const [contextMenu, setContextMenu] = useState<{ open: boolean; x: number; y: number }>({ open: false, x: 0, y: 0 });
  const [activePanelTab, setActivePanelTab] = useState<"layers" | "history" | "adjustments" | "channels">("layers");
  const [canvasRotation, setCanvasRotation] = useState(0); // degrees: 0, 90, 180, 270
  const [showColorPicker, setShowColorPicker] = useState(false);
  // Channels panel — RGB channel isolation. When a channel is OFF, that color
  // channel is suppressed on the artboard content via a CSS filter chain.
  const [channels, setChannels] = useState<{ r: boolean; g: boolean; b: boolean }>({ r: true, g: true, b: true });
  // Eye cursor follows mouse globally (for the .ps-cursor-eyedropper element).
  const [eyeCursor, setEyeCursor] = useState<{ x: number; y: number } | null>(null);
  // Per-layer opacity + blend mode for the "Canvas Edits" layer (strokes + texts).
  // These power the LayersPanel footer controls and apply to the user's edits as a group.
  const [layerOpacity, setLayerOpacity] = useState(100);
  const [layerBlendMode, setLayerBlendMode] = useState<string>("normal");
  const [selectedLayerId, setSelectedLayerId] = useState<string>("canvas-edits");

  // Show welcome dialog once on first boot (after splash) if not dismissed.
  // Skipped on phones: the modal covers the hero that now paints immediately.
  useEffect(() => {
    if (booted && !isPhone && !isWelcomeDismissed()) {
      const t = window.setTimeout(() => setWelcomeOpen(true), 600);
      return () => window.clearTimeout(t);
    }
  }, [booted, isPhone]);

  // Brush color follows accent by default — but user can override via palette
  useEffect(() => {
    setBrushColor(swatch.accent);
    // Also set textColor to follow accent unless user has manually changed it
    setTextColor(swatch.accent);
  }, [swatch]);

  // Track mouse globally for the eyedropper custom cursor (a fixed-position element).
  // Only active when the eyedropper tool is selected, to avoid unnecessary work.
  useEffect(() => {
    if (activeTool !== "eyedropper") {
      setEyeCursor(null);
      return;
    }
    const onMove = (e: MouseEvent) => setEyeCursor({ x: e.clientX, y: e.clientY });
    const onLeave = () => setEyeCursor(null);
    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [activeTool]);

  // Channels filter — when one or more RGB channels are disabled, apply a
  // chain of CSS filters to the artboard content that suppresses the
  // missing channels. We compose this with the existing adjustments filter
  // via a CSS custom property so Canvas.tsx can pick it up.
  const channelsFilter = useMemo(() => {
    const { r, g, b } = channels;
    if (r && g && b) return "none";
    // Photoshop-style channel isolation: when only R is on, the image becomes
    // a red monochrome. We approximate this with sepia + hue-rotate + saturate
    // chains. Each combination is hand-tuned to feel like Photoshop's channel mixer.
    if (r && !g && !b) return "saturate(8) sepia(1) hue-rotate(-50deg) brightness(0.95)";
    if (!r && g && !b) return "saturate(8) sepia(1) hue-rotate(80deg) brightness(0.9)";
    if (!r && !g && b) return "saturate(8) sepia(1) hue-rotate(180deg) brightness(0.95)";
    if (r && g && !b) return "saturate(2.5) sepia(0.6) hue-rotate(-25deg) brightness(1.02)";
    if (r && !g && b) return "saturate(2.5) sepia(0.6) hue-rotate(-110deg) brightness(1.02)";
    if (!r && g && b) return "saturate(2.5) sepia(0.6) hue-rotate(95deg) brightness(1.02)";
    // All off — pitch black
    return "brightness(0)";
  }, [channels]);

  const activeToolLabel = useMemo(() => {
    const labels: Record<ToolId, string> = {
      move: "Move",
      zoom: "Zoom",
      brush: "Brush",
      text: "Type",
      marquee: "Rectangular Marquee",
      eyedropper: "Eyedropper",
      eraser: "Eraser",
      hand: "Hand",
      scroll: "Scroll",
    };
    return labels[activeTool];
  }, [activeTool]);

  // layer count for status bar (and export share-card)
  const layerCount =
    (openProject?.timeline?.length ?? 0) + 4 + (strokes.length > 0 ? 1 : 0) + (texts.length > 0 ? 1 : 0);

  const switchMode = useCallback(() => {
    setOpenProject(null);
    setMode((m) => {
      const next = m === "design" ? "pharma" : "design";
      showToast(`Switched to ${next === "design" ? "Designer" : "Pharmacist"} mode`, "accent");
      playSound("toggle");
      return next;
    });
  }, [playSound]);

  const openProjectFn = useCallback((p: Project) => {
    setOpenProject(p);
    resetView();
    setPan({ x: 0, y: 0 });
    showToast(`Opened ${p.title}`, "success");
    playSound("open");
  }, [resetView, setPan, playSound]);

  const closeProject = useCallback(() => {
    setOpenProject(null);
    playSound("close");
  }, [playSound]);

  const toggleProject = useCallback((id: number) => {
    setHiddenProjects((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
    playSound("toggle");
  }, [playSound]);

  // Layer-panel "scroll to section" → dispatch event the Canvas listens for
  const scrollToSection = useCallback((id: string) => {
    if (id.startsWith("proj-card-")) {
      // open the project instead
      const pid = Number(id.replace("proj-card-", ""));
      const p = projects.find((x) => x.id === pid);
      if (p) openProjectFn(p);
      return;
    }
    window.dispatchEvent(new CustomEvent("ps-scroll-section", { detail: id }));
  }, [openProjectFn]);

  // Eyedropper — sample a color from the canvas and adopt it as the brush color
  const onSampleColor = useCallback((color: string) => {
    setBrushColor(color);
    setSampledColors((prev) => {
      const hex = color.toLowerCase();
      const filtered = prev.filter((c) => c.toLowerCase() !== hex);
      return [color, ...filtered].slice(0, 12);
    });
    showToast(`Sampled color ${color.toUpperCase()}`, "accent");
    playSound("toast");
  }, [playSound]);

  // Tool selection with sound
  const selectTool = useCallback((t: ToolId) => {
    setActiveTool(t);
    playSound("tool");
  }, [setActiveTool, playSound]);

  // Jump to a history entry
  const onJumpHistory = useCallback((entryId: string) => {
    jumpTo(entryId);
    showToast("Rewound to earlier state", "info");
    playSound("close");
  }, [jumpTo, playSound]);

  // Reset adjustments
  const onResetAdjustments = useCallback(() => {
    setAdjustments(defaultAdjustments);
    showToast("Adjustments reset", "info");
    playSound("toggle");
  }, [playSound]);

  // Context menu action handler
  const onContextAction = useCallback((action: string) => {
    switch (action) {
      case "Deselect":
        showToast("Selection cleared", "info");
        playSound("toggle");
        break;
      case "Free Transform":
        showToast("Free Transform — drag handles to resize", "info");
        playSound("toggle");
        break;
      case "Cut":
        // Cut all strokes & texts to clipboard
        if (strokes.length > 0 || texts.length > 0) {
          const clipboardData = JSON.stringify({ strokes, texts });
          navigator.clipboard.writeText(clipboardData).then(() => {
            clearAll();
            showToast("Cut to clipboard", "success");
            playSound("toggle");
          }).catch(() => {
            showToast("Cut — clipboard access denied", "warning");
          });
        } else {
          showToast("Nothing to cut", "info");
        }
        break;
      case "Copy":
        if (strokes.length > 0 || texts.length > 0) {
          const copyData = JSON.stringify({ strokes, texts });
          navigator.clipboard.writeText(copyData).then(() => {
            showToast("Copied to clipboard", "success");
            playSound("toggle");
          }).catch(() => {
            showToast("Copy — clipboard access denied", "warning");
          });
        } else {
          showToast("Nothing to copy", "info");
        }
        break;
      case "Paste":
        navigator.clipboard.readText().then((text) => {
          try {
            const data = JSON.parse(text);
            if (data.strokes) {
              for (const s of data.strokes) addStroke(s);
            }
            if (data.texts) {
              for (const t of data.texts) addText(t);
            }
            showToast("Pasted from clipboard", "success");
            playSound("open");
          } catch {
            showToast("Paste — no valid clipboard data", "warning");
          }
        }).catch(() => {
          showToast("Paste — clipboard access denied", "warning");
        });
        break;
      case "Fill":
        // Fill the canvas with foreground color as a large paint stroke
        addStroke({ x: 50, y: 50, size: 999, color: brushColor, rotation: 0 });
        showToast("Filled with foreground color", "accent");
        playSound("paint");
        break;
      case "Adjustments":
        setActivePanelTab("adjustments");
        setRightPanelOpen(true);
        showToast("Opened Adjustments panel", "accent");
        break;
      case "Rotate Canvas":
        setCanvasRotation((r) => (r + 90) % 360);
        showToast(`Canvas rotated to ${((canvasRotation + 90) % 360)}°`, "accent");
        playSound("toggle");
        break;
      case "Clear":
        clearAll();
        showToast("Canvas cleared", "warning");
        playSound("error");
        break;
      default:
        break;
    }
  }, [clearAll, playSound]);

  // Export a share-card PNG of the current workspace state.
  // Renders a 1200×750 canvas with: project cover (or gradient), title, mode badge,
  // tool name, zoom, stroke/text counts, accent color swatches, and a watermark.
  // This is more reliable than DOM-serialization (foreignObject) which fails with
  // cross-origin images and huge computed-style strings.
  const onExportPNG = useCallback(() => {
    if (exporting) return;
    setExporting(true);
    showToast("Preparing export…", "info");
    requestAnimationFrame(() => {
      try {
        const W = 1200;
        const H = 750;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setExporting(false);
          showToast("Export failed (no 2D context)", "warning");
          return;
        }
        // Helper: round rect
        const rr = (x: number, y: number, w: number, h: number, r: number) => {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        };
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--ps-accent").trim() || "#2dd4bf";
        const docTitle = openProject?.title ?? (mode === "design" ? "Designer Workspace" : "Pharmacist Workspace");
        const docSubtitle = openProject
          ? `${openProject.category} · ${openProject.year}`
          : `${mode === "design" ? "Design" : "Pharma"} portfolio · Abdullah Emad`;
        // 1. Background gradient (dark)
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, "#0b0b0c");
        bgGrad.addColorStop(1, "#15151a");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);
        // 2. Accent glow orb (top-right)
        const glow = ctx.createRadialGradient(W - 100, 80, 0, W - 100, 80, 400);
        glow.addColorStop(0, accent + "55");
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        // 3. Cover image (if open project) or accent gradient block
        const drawCover = (img: HTMLImageElement | null) => {
          const cx = 60, cy = 130, cw = 540, ch = 380;
          // Card shadow
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.5)";
          ctx.shadowBlur = 30;
          ctx.shadowOffsetY = 12;
          rr(cx, cy, cw, ch, 16);
          ctx.fillStyle = "#1a1a1c";
          ctx.fill();
          ctx.restore();
          // Clip and draw image or gradient
          ctx.save();
          rr(cx, cy, cw, ch, 16);
          ctx.clip();
          if (img) {
            // Cover-fit
            const ir = img.width / img.height;
            const cr = cw / ch;
            let dw = cw, dh = ch, dx = cx, dy = cy;
            if (ir > cr) { dw = ch * ir; dx = cx - (dw - cw) / 2; }
            else { dh = cw / ir; dy = cy - (dh - ch) / 2; }
            ctx.drawImage(img, dx, dy, dw, dh);
          } else {
            const cg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
            cg.addColorStop(0, accent);
            cg.addColorStop(1, "#0ea5e9");
            ctx.fillStyle = cg;
            ctx.fillRect(cx, cy, cw, ch);
            // Geometric pattern overlay
            ctx.strokeStyle = "rgba(255,255,255,0.12)";
            ctx.lineWidth = 1;
            for (let i = 0; i < 12; i++) {
              ctx.beginPath();
              ctx.moveTo(cx, cy + (i * ch) / 12);
              ctx.lineTo(cx + cw, cy + (i * ch) / 12);
              ctx.stroke();
            }
          }
          // Bottom gradient overlay on cover
          const og = ctx.createLinearGradient(0, cy + ch * 0.5, 0, cy + ch);
          og.addColorStop(0, "transparent");
          og.addColorStop(1, "rgba(0,0,0,0.7)");
          ctx.fillStyle = og;
          ctx.fillRect(cx, cy, cw, ch);
          ctx.restore();
          // Border
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.lineWidth = 1;
          rr(cx, cy, cw, ch, 16);
          ctx.stroke();
          // Year tag chip
          ctx.fillStyle = "rgba(0,0,0,0.6)";
          rr(cx + 16, cy + 16, 70, 26, 6);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = "600 12px system-ui, sans-serif";
          ctx.textBaseline = "middle";
          ctx.fillText(openProject?.year ?? "2025", cx + 28, cy + 30);
          // Continue with text panel
          drawTextPanel();
        };
        // 4. Right text panel
        const drawTextPanel = () => {
          const tx = 660, ty = 130;
          // Mode badge
          ctx.fillStyle = accent + "22";
          rr(tx, ty, 160, 30, 15);
          ctx.fill();
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(tx + 16, ty + 15, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = accent;
          ctx.font = "700 11px system-ui, sans-serif";
          ctx.textBaseline = "middle";
          ctx.fillText(mode === "design" ? "DESIGNER MODE" : "PHARMACIST MODE", tx + 28, ty + 16);
          // Title
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 32px system-ui, sans-serif";
          ctx.textBaseline = "top";
          // Wrap title
          const words = docTitle.split(" ");
          let line = "";
          let y = ty + 50;
          const maxWidth = W - tx - 60;
          for (const w of words) {
            const test = line ? line + " " + w : w;
            if (ctx.measureText(test).width > maxWidth && line) {
              ctx.fillText(line, tx, y);
              line = w;
              y += 38;
            } else {
              line = test;
            }
          }
          ctx.fillText(line, tx, y);
          y += 50;
          // Subtitle
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.font = "400 14px system-ui, sans-serif";
          ctx.fillText(docSubtitle, tx, y);
          y += 32;
          // Stats grid
          const stats: [string, string][] = [
            ["TOOL", activeToolLabel],
            ["ZOOM", `${zoom}%`],
            ["LAYERS", String(layerCount)],
            ["STROKES", String(strokes.length)],
            ["TEXT LAYERS", String(texts.length)],
            ["BRUSH", brushColor.toUpperCase()],
          ];
          const colW = 145;
          const rowH = 56;
          stats.forEach((s, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const sx = tx + col * colW;
            const sy = y + row * rowH;
            ctx.fillStyle = "rgba(255,255,255,0.04)";
            rr(sx, sy, colW - 12, 48, 8);
            ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.08)";
            ctx.lineWidth = 1;
            rr(sx, sy, colW - 12, 48, 8);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,255,255,0.4)";
            ctx.font = "600 9px system-ui, sans-serif";
            ctx.textBaseline = "top";
            ctx.fillText(s[0], sx + 12, sy + 8);
            ctx.fillStyle = "#ffffff";
            ctx.font = "600 14px system-ui, sans-serif";
            ctx.fillText(s[1], sx + 12, sy + 24);
            // Color swatch for brush
            if (s[0] === "BRUSH") {
              ctx.fillStyle = brushColor;
              rr(sx + colW - 28, sy + 14, 16, 16, 4);
              ctx.fill();
            }
          });
          // Footer
          ctx.fillStyle = "rgba(255,255,255,0.3)";
          ctx.font = "500 11px system-ui, sans-serif";
          ctx.textBaseline = "bottom";
          ctx.fillText(`Photoshop Portfolio · Abdullah Emad · ${new Date().getFullYear()}`, 60, H - 30);
          ctx.fillStyle = accent;
          ctx.fillRect(60, H - 22, 40, 2);
          // Export PNG
          canvas.toBlob((outBlob) => {
            if (!outBlob) {
              setExporting(false);
              showToast("Export failed", "warning");
              return;
            }
            const dlUrl = URL.createObjectURL(outBlob);
            const a = document.createElement("a");
            const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
            const docName = (openProject?.title ?? (mode === "design" ? "designer" : "pharma"))
              .replace(/[^a-z0-9]+/gi, "-")
              .toLowerCase();
            a.href = dlUrl;
            a.download = `${docName}-${stamp}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
            setExporting(false);
            showToast("Exported PNG to your downloads", "success");
          }, "image/png");
        };
        // Load cover image if available, then draw
        const coverSrc = openProject?.cover;
        if (coverSrc) {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => drawCover(img);
          img.onerror = () => drawCover(null);
          img.src = coverSrc;
        } else {
          drawCover(null);
        }
      } catch (err) {
        console.error("export error", err);
        setExporting(false);
        showToast("Export failed", "warning");
      }
    });
  }, [exporting, openProject, mode, activeToolLabel, zoom, layerCount, strokes.length, texts.length, brushColor]);

  // Menu actions
  const onMenuAction = useCallback(
    (action: string) => {
      switch (action) {
        case "Zoom In":
          zoomIn();
          break;
        case "Zoom Out":
          zoomOut();
          break;
        case "Fit on Screen":
        case "Actual Pixels":
          reset();
          resetView();
          setPan({ x: 0, y: 0 });
          break;
        case "New…":
          clearAll();
          setOpenProject(null);
          resetView();
          setPan({ x: 0, y: 0 });
          showToast("Canvas cleared — fresh start!", "success");
          playSound("open");
          break;
        case "Rulers":
          setShowRulers((v) => !v);
          showToast(`Rulers ${!showRulers ? "shown" : "hidden"}`, "info");
          playSound("toggle");
          break;
        case "Guides":
          setShowGuides((v) => !v);
          showToast(`Guides ${!showGuides ? "shown" : "hidden"}`, "info");
          playSound("toggle");
          break;
        case "Grid":
          setShowGrid((v) => !v);
          showToast(`Grid ${!showGrid ? "shown" : "hidden"}`, "info");
          playSound("toggle");
          break;
        case "Pixel Grid":
          setShowPixelGrid((v) => !v);
          showToast(`Pixel grid ${!showPixelGrid ? "shown" : "hidden"}`, "info");
          playSound("toggle");
          break;
        case "Save":
          const saved = saveNow();
          showToast(saved ? "Project saved" : "Nothing to save", saved ? "success" : "info");
          playSound("toggle");
          break;
        case "Open Recent":
          const loaded = loadFromStorage();
          if (loaded) {
            showToast("Restored saved project", "success");
            playSound("open");
          } else {
            showToast("No saved project found", "info");
          }
          break;
        case "Snap":
          setSnapEnabled((v) => !v);
          showToast(`Snap ${!snapEnabled ? "enabled" : "disabled"}`, "info");
          playSound("toggle");
          break;
        case "Adjustments…":
          setActivePanelTab("adjustments");
          setRightPanelOpen(true);
          showToast("Opened Adjustments panel", "accent");
          playSound("toggle");
          break;
        case "Rotate Canvas":
          setCanvasRotation((r) => (r + 90) % 360);
          showToast(`Canvas rotated to ${((canvasRotation + 90) % 360)}°`, "accent");
          playSound("toggle");
          break;
        case "History":
          setActivePanelTab("history");
          setRightPanelOpen(true);
          showToast("Opened History panel", "accent");
          playSound("toggle");
          break;
        case "Adjustments":
          // Window menu item
          setActivePanelTab("adjustments");
          setRightPanelOpen(true);
          showToast("Opened Adjustments panel", "accent");
          playSound("toggle");
          break;
        case "Navigator":
        case "Layers":
          setRightPanelOpen(true);
          setActivePanelTab("layers");
          showToast(`${action} panel shown`, "info");
          playSound("toggle");
          break;
        case "Welcome Screen":
          setWelcomeOpen(true);
          playSound("open");
          break;
        case "Export As…":
        case "Save for Web":
          onExportPNG();
          break;
        case "Keyboard Shortcuts…":
          setHelpOpen(true);
          playSound("open");
          break;
        case "How to Edit Content…":
          setGuideOpen(true);
          playSound("open");
          break;
        case "About Photoshop Portfolio":
          setAboutOpen(true);
          playSound("open");
          break;
        case "Admin Guide…":
          setAdminGuideOpen(true);
          playSound("open");
          break;
        case "Visit Abdullah's LinkedIn":
          window.open(contact.linkedin, "_blank", "noreferrer");
          showToast("Opening LinkedIn…", "accent");
          break;
        case "Undo":
          undo();
          showToast("Undo", "info");
          playSound("close");
          break;
        default:
          break;
      }
    },
    [zoomIn, zoomOut, reset, resetView, setPan, clearAll, showRulers, showGuides, showGrid, showPixelGrid, snapEnabled, saveNow, loadFromStorage, onExportPNG, playSound, undo, addStroke, brushColor, strokes, texts, canvasRotation]
  );

  // Navigator click → scroll artboard to that fractional position
  const onNavScrollTo = useCallback((fracX: number, fracY: number) => {
    const art = document.querySelector(".ps-artboard") as HTMLElement | null;
    if (!art) return;
    const targetX = Math.max(0, Math.min(art.scrollWidth - art.clientWidth, fracX * art.scrollWidth - art.clientWidth / 2));
    const targetY = Math.max(0, Math.min(art.scrollHeight - art.clientHeight, fracY * art.scrollHeight - art.clientHeight / 2));
    art.scrollTo({ left: targetX, top: targetY, behavior: "smooth" });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";
      // Escape closes any open dialog/modal (handled before the meta/ctrl branch).
      // We allow Escape even when focused inside an input (e.g. the admin
      // password field) so users can always escape out.
      if (e.key === "Escape") {
        if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
          return;
        }
        if (aboutOpen) {
          e.preventDefault();
          setAboutOpen(false);
          return;
        }
        if (adminGuideOpen) {
          e.preventDefault();
          setAdminGuideOpen(false);
          return;
        }
        if (welcomeOpen) {
          e.preventDefault();
          setWelcomeOpen(false);
          return;
        }
        return;
      }
      if (isTyping) return;
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "=" || e.key === "+") {
          e.preventDefault();
          zoomIn();
        } else if (e.key === "-" || e.key === "_") {
          e.preventDefault();
          zoomOut();
        } else if (e.key === "0") {
          e.preventDefault();
          reset();
          resetView();
          setPan({ x: 0, y: 0 });
          showToast("Zoom reset to 100%", "info");
        } else if (e.key === "m" || e.key === "M") {
          e.preventDefault();
          switchMode();
        } else if (e.key === "z" || e.key === "Z") {
          e.preventDefault();
          undo();
          showToast("Undo", "info");
        } else if (e.key === "d" || e.key === "D") {
          e.preventDefault();
          toggleDark();
          showToast(`Switched to ${!dark ? "dark" : "light"} mode`, "accent");
        } else if (e.key === "u" || e.key === "U") {
          e.preventDefault();
          setActivePanelTab("adjustments");
          setRightPanelOpen(true);
          showToast("Opened Adjustments panel", "accent");
        } else if (e.key === "h" || e.key === "H") {
          e.preventDefault();
          setActivePanelTab("history");
          setRightPanelOpen(true);
          showToast("Opened History panel", "accent");
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          setCanvasRotation((r) => (r + 90) % 360);
          showToast(`Canvas rotated to ${((canvasRotation + 90) % 360)}°`, "accent");
        } else if (e.key === "g" || e.key === "G") {
          e.preventDefault();
          setShowGrid((v) => !v);
          showToast(`Grid ${!showGrid ? "shown" : "hidden"}`, "info");
        } else if (e.key === "s" || e.key === "S") {
          e.preventDefault();
          const saved = saveNow();
          showToast(saved ? "Project saved" : "Nothing to save", saved ? "success" : "info");
        }
        return;
      }
      const map: Record<string, ToolId> = {
        v: "move",
        m: "marquee",
        i: "eyedropper",
        b: "brush",
        e: "eraser",
        t: "text",
        z: "zoom",
        h: "hand",
        s: "scroll",
      };
      const t = map[e.key.toLowerCase()];
      if (t) {
        setActiveTool(t);
        e.preventDefault();
      }
      if (e.key === "[") setBrushSize((s) => Math.max(4, s - 4));
      if (e.key === "]") setBrushSize((s) => Math.min(120, s + 4));
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setHelpOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setActiveTool, zoomIn, zoomOut, reset, resetView, setPan, switchMode, undo, toggleDark, dark, helpOpen, aboutOpen, adminGuideOpen, welcomeOpen]);

  if (!mounted) {
    return <BootSplash onDone={() => setBooted(true)} />;
  }

  if (!isPhone && !booted) {
    return <BootSplash onDone={() => setBooted(true)} />;
  }

  return (
    <div className="ps-shell">
      <MenuBar
        mode={mode}
        onSwitchMode={switchMode}
        dark={dark}
        onToggleDark={toggleDark}
        onToggleRightPanel={() => setRightPanelOpen((o) => !o)}
        rightPanelOpen={rightPanelOpen}
        onMenuAction={onMenuAction}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <OptionsBar
        activeTool={activeTool}
        zoom={zoom}
        brushColor={brushColor}
        brushSize={brushSize}
        opacity={opacity}
        brushHardness={brushHardness}
        brushShape={brushShape}
        onBrushColor={setBrushColor}
        onBrushSize={setBrushSize}
        onOpacity={setOpacity}
        onBrushHardness={setBrushHardness}
        onBrushShape={setBrushShape}
        textSize={textSize}
        textColor={textColor}
        textBold={textBold}
        textItalic={textItalic}
        textAlign={textAlign}
        onTextSize={setTextSize}
        onTextColor={setTextColor}
        onTextBold={setTextBold}
        onTextItalic={setTextItalic}
        onTextAlign={setTextAlignState}
        sampledColors={sampledColors}
        onPickSampled={(c) => { setBrushColor(c); showToast(`Picked ${c.toUpperCase()}`, "accent"); playSound("toggle"); }}
        showColorPicker={showColorPicker}
        onToggleColorPicker={() => setShowColorPicker((o) => !o)}
        onBrushPreset={(preset) => {
          setBrushSize(preset.size);
          setBrushHardness(preset.hardness);
          setBrushShape(preset.shape);
          playSound("toggle");
        }}
      />
      <div className="ps-workspace">
        {/* Animated aurora background behind panels */}
        <div className="ps-aurora-bg" aria-hidden>
          <span className="ps-aurora-blob b1" />
          <span className="ps-aurora-blob b2" />
          <span className="ps-aurora-blob b3" />
        </div>
        <Toolbar
          activeTool={activeTool}
          onSelect={selectTool}
          brushColor={brushColor}
          onCycleBrushColor={() => {
            const idx = brushColors.indexOf(brushColor);
            setBrushColor(brushColors[(idx + 1) % brushColors.length]);
          }}
        />
        {/* Mode transition — AnimatePresence wraps the canvas content
            so switching between Designer/Pharmacist modes triggers a
            brief fade/scale transition with an accent color flash. */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            className="ps-canvas-transition-wrap"
            style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0, minHeight: 0, position: "relative" }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            {/* Accent flash overlay — briefly shows accent color when mode switches */}
            <motion.div
              className="ps-mode-flash"
              aria-hidden
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            <Canvas
          tool={activeTool}
          zoom={zoom}
          pan={pan}
          setPan={setPan}
          canvasRotation={canvasRotation}
          brushColor={brushColor}
          brushSize={brushSize}
          opacity={opacity}
          strokes={strokes}
          texts={texts}
          onAddStroke={addStroke}
          onAddText={addText}
          onUpdateText={updateText}
          onRemoveText={removeText}
          onRemoveNearby={removeNearby}
          mode={mode}
          openProject={openProject}
          onOpenProject={openProjectFn}
          onCloseProject={closeProject}
          hiddenProjects={hiddenProjects}
          onToggleProject={toggleProject}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onSampleColor={onSampleColor}
          showRulers={showRulers}
          showGuides={showGuides}
          showGrid={showGrid}
          showPixelGrid={showPixelGrid}
          snapEnabled={snapEnabled}
          onCursorMove={setCursor}
          onViewportChange={setViewport}
          adjustments={adjustments}
          channelsFilter={channelsFilter}
          onContextMenu={(pos) => setContextMenu({ open: true, x: pos.x, y: pos.y })}
          textSize={textSize}
          textColor={textColor}
          textBold={textBold}
          textItalic={textItalic}
          textAlign={textAlign}
          brushHardness={brushHardness}
          brushShape={brushShape}
          layerOpacity={layerOpacity}
          layerBlendMode={layerBlendMode}
        />
          </motion.div>
        </AnimatePresence>

        {/* Backdrop for mobile right panel */}
        <div
          className={`ps-backdrop ${rightPanelOpen ? "show" : ""}`}
          onClick={() => setRightPanelOpen(false)}
        />

        {/* Right panel column: tabbed (Layers / History / Adjustments / Channels) + Swatches + Navigator */}
        <div className={`ps-right-panel ${rightPanelOpen ? "open mobile-open" : ""}`}>
          <div className="ps-panel-tabs" role="tablist" aria-label="Right panel tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activePanelTab === "layers"}
              className={`ps-panel-tab ${activePanelTab === "layers" ? "active" : ""}`}
              onClick={() => setActivePanelTab("layers")}
            >
              Layers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePanelTab === "history"}
              className={`ps-panel-tab ${activePanelTab === "history" ? "active" : ""}`}
              onClick={() => setActivePanelTab("history")}
            >
              History
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePanelTab === "adjustments"}
              className={`ps-panel-tab ${activePanelTab === "adjustments" ? "active" : ""}`}
              onClick={() => setActivePanelTab("adjustments")}
            >
              Adjust
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePanelTab === "channels"}
              className={`ps-panel-tab ${activePanelTab === "channels" ? "active" : ""}`}
              onClick={() => setActivePanelTab("channels")}
            >
              Channels
            </button>
          </div>

          {activePanelTab === "layers" && (
            <LayersPanel
              mode={mode}
              openProject={openProject}
              hiddenProjects={hiddenProjects}
              onToggleProject={toggleProject}
              onScrollSection={scrollToSection}
              strokeCount={strokes.length}
              textCount={texts.length}
              onClearCanvas={clearAll}
              layerOpacity={layerOpacity}
              onLayerOpacityChange={setLayerOpacity}
              layerBlendMode={layerBlendMode}
              onLayerBlendModeChange={setLayerBlendMode}
              selectedLayerId={selectedLayerId}
              onSelectLayer={setSelectedLayerId}
            />
          )}
          {activePanelTab === "history" && (
            <HistoryPanel
              history={history}
              onJump={onJumpHistory}
              onUndo={undo}
            />
          )}
          {activePanelTab === "adjustments" && (
            <AdjustmentsPanel
              adjustments={adjustments}
              onChange={setAdjustments}
              onReset={onResetAdjustments}
            />
          )}
          {activePanelTab === "channels" && (
            <ChannelsPanel
              channels={channels}
              onChange={setChannels}
              onReset={() => { setChannels({ r: true, g: true, b: true }); showToast("Channels reset to RGB", "info"); playSound("toggle"); }}
            />
          )}

          <Swatches
            swatches={swatches}
            active={swatch}
            onChange={(s) => { setSwatch(s); playSound("toggle"); }}
          />
          <Navigator
            viewport={viewport}
            onScrollTo={onNavScrollTo}
            docTitle={openProject?.title ?? (mode === "design" ? "designer.psd" : "pharma.psd")}
          />
        </div>
      </div>
      <StatusBar
        zoom={zoom}
        mode={mode}
        activeToolLabel={activeToolLabel}
        projectTitle={openProject?.title ?? null}
        layerCount={layerCount}
        strokeCount={strokes.length}
        textCount={texts.length}
        brushColor={brushColor}
        cursorX={cursor?.x ?? null}
        cursorY={cursor?.y ?? null}
        exporting={exporting}
        canvasRotation={canvasRotation}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onExport={onExportPNG}
      />
      <PSToasts />
      {everOpened.help && <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />}
      {everOpened.guide && <ContentGuide open={guideOpen} onClose={() => setGuideOpen(false)} />}
      {everOpened.about && <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />}
      {everOpened.admin && (
        <AdminGuideDialog open={adminGuideOpen} onClose={() => setAdminGuideOpen(false)} />
      )}
      <ContextMenu
        open={contextMenu.open}
        x={contextMenu.x}
        y={contextMenu.y}
        onClose={() => setContextMenu((c) => ({ ...c, open: false }))}
        onAction={onContextAction}
      />
      <WelcomeDialog
        open={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        onOpenDesigner={() => { if (mode !== "design") switchMode(); }}
        onOpenPharmacist={() => { if (mode !== "pharma") switchMode(); }}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Mobile panel toggle FAB — only visible on screens ≤ 640px (CSS-controlled).
          Toggles the right panel (Layers/History/Adjust/Channels) open/closed. */}
      <button
        type="button"
        className="ps-mobile-panel-toggle"
        aria-label={rightPanelOpen ? "Close panels" : "Open panels"}
        aria-expanded={rightPanelOpen}
        onClick={() => setRightPanelOpen((o) => !o)}
      >
        <PanelRightIcon size={18} />
      </button>

      {/* Eyedropper custom cursor — fixed-position element following the mouse.
          Only rendered when the eyedropper tool is active and the cursor is in
          the viewport. CSS handles the dashed ring + accent dot + crosshair. */}
      {activeTool === "eyedropper" && eyeCursor && (
        <div
          className="ps-cursor-eyedropper hovering"
          style={{ left: eyeCursor.x, top: eyeCursor.y }}
          aria-hidden
        />
      )}

      {/* Film grain overlay — fixed full-screen, gives the workspace a subtle
          analog/photographic texture. CSS handles opacity + blend mode per theme. */}
      <div className="ps-grain-overlay" aria-hidden />
    </div>
  );
}
