"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  Type as TypeIcon,
  Image as ImageIcon,
  Square,
  Folder,
  FolderOpen,
  Layers as LayersIcon,
  SlidersHorizontal,
  Trash2,
  Brush,
} from "lucide-react";
import type { Project } from "@/lib/data";
import { projects as allProjects } from "@/lib/data";

export interface LayerDef {
  id: string;
  name: string;
  type: "image" | "text" | "adjustment" | "background" | "group" | "shape";
  thumbColor?: string;
  children?: LayerDef[];
  hidden?: boolean;
  sectionId?: string;
}

interface LayersPanelProps {
  mode: "design" | "pharma";
  openProject: Project | null;
  hiddenProjects: Set<number>;
  onToggleProject: (id: number) => void;
  onScrollSection: (id: string) => void;
  strokeCount: number;
  textCount: number;
  onClearCanvas: () => void;
  layerOpacity: number;
  onLayerOpacityChange: (n: number) => void;
  layerBlendMode: string;
  onLayerBlendModeChange: (m: string) => void;
  selectedLayerId: string;
  onSelectLayer: (id: string) => void;
}

const BLEND_MODES = [
  "Normal",
  "Multiply",
  "Screen",
  "Overlay",
  "Soft Light",
  "Hard Light",
  "Color Dodge",
  "Color Burn",
  "Darken",
  "Lighten",
  "Difference",
  "Exclusion",
  "Hue",
  "Saturation",
  "Color",
  "Luminosity",
] as const;

function blendModeToCss(m: string): string {
  return m.toLowerCase().replace(/\s+/g, "-");
}

function LayerTypeIcon({ type }: { type: LayerDef["type"] }) {
  const s = { size: 11, style: { color: "rgba(255,255,255,0.85)" } };
  switch (type) {
    case "image":
      return <ImageIcon {...s} />;
    case "text":
      return <TypeIcon {...s} />;
    case "adjustment":
      return <SlidersHorizontal {...s} />;
    case "background":
      return <Square {...s} />;
    case "group":
      return <Folder {...s} />;
    default:
      return <Square {...s} />;
  }
}

function LayerRow({
  layer,
  depth,
  hiddenIds,
  onToggle,
  onSelect,
}: {
  layer: LayerDef;
  depth: number;
  hiddenIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (l: LayerDef) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = !!layer.children?.length;
  // hidden = explicitly hidden via local toggle OR via parent (project layer.hidden prop)
  const hidden = layer.hidden || hiddenIds.has(layer.id);

  return (
    <>
      <div
        className={`ps-layer-row ${hidden ? "hidden" : ""}`}
        style={{ paddingLeft: 6 + depth * 14 }}
        onClick={() => onSelect(layer)}
      >
        <span
          className="ps-layer-eye"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(layer.id);
          }}
        >
          {hidden ? <EyeOff size={12} /> : <Eye size={12} />}
        </span>
        <span
          className="ps-layer-chevron"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) setExpanded((x) => !x);
          }}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={12} />
            ) : (
              <ChevronRight size={12} />
            )
          ) : (
            <span style={{ width: 12 }} />
          )}
        </span>
        <span
          className="ps-layer-thumb"
          style={{ background: layer.thumbColor ?? "#3a3a3a" }}
        >
          {hasChildren && expanded ? <FolderOpen size={11} /> : <LayerTypeIcon type={layer.type} />}
        </span>
        <span className="ps-layer-name">{layer.name}</span>
      </div>
      {hasChildren && expanded && (
        <>
          {layer.children!.map((c) => (
            <LayerRow
              key={c.id}
              layer={c}
              depth={depth + 1}
              hiddenIds={hiddenIds}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </>
      )}
    </>
  );
}

export function LayersPanel({
  mode,
  openProject,
  hiddenProjects,
  onToggleProject,
  onScrollSection,
  strokeCount,
  textCount,
  onClearCanvas,
  layerOpacity,
  onLayerOpacityChange,
  layerBlendMode,
  onLayerBlendModeChange,
  selectedLayerId,
  onSelectLayer,
}: LayersPanelProps) {
  const [tab, setTab] = useState<"layers" | "channels">("layers");
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const canvasEditsId = "canvas-edits";
  const canvasEditsSelected = selectedLayerId === canvasEditsId;

  const docName = openProject
    ? `${openProject.title.split(" ").slice(0, 2).join("-").toLowerCase()}.psd`
    : mode === "design"
      ? "designer.psd"
      : "pharma.psd";

  const layers: LayerDef[] = openProject
    ? buildProjectLayers(openProject)
    : buildDocLayers(mode, hiddenProjects);

  const onToggle = (id: string) => {
    // If it's a project layer, toggle the project visibility
    if (id.startsWith("proj-")) {
      const pid = Number(id.replace("proj-", ""));
      onToggleProject(pid);
      return;
    }
    setHiddenIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const onSelect = (l: LayerDef) => {
    if (l.sectionId) onScrollSection(l.sectionId);
  };

  return (
    <>
      {tab === "layers" && (
        <>
          <div className="ps-panel-section" style={{ flex: 1, minHeight: 0 }}>
            <div className="ps-panel-head">
              <span>{docName}</span>
              <LayersIcon size={12} style={{ color: "var(--ps-text-dim)" }} />
            </div>
            <div className="ps-layers-list ps-scroll">
              {/* User-created canvas layers */}
              {(strokeCount > 0 || textCount > 0) && (
                <div
                  className={`ps-layer-row ${canvasEditsSelected ? "selected" : ""}`}
                  style={{ background: canvasEditsSelected ? "var(--ps-accent-soft)" : "var(--ps-accent-soft)", color: "var(--ps-accent)" }}
                  onClick={() => onSelectLayer(canvasEditsId)}
                  title="Click to select — the opacity + blend mode below apply to this layer"
                >
                  <span className="ps-layer-eye">
                    <Eye size={12} />
                  </span>
                  <span className="ps-layer-chevron">
                    <ChevronDown size={12} />
                  </span>
                  <span
                    className="ps-layer-thumb"
                    style={{ background: "var(--ps-accent)" }}
                  >
                    <Brush size={10} />
                  </span>
                  <span className="ps-layer-name">Canvas Edits</span>
                </div>
              )}
              {textCount > 0 && (
                <div className="ps-layer-row" style={{ paddingLeft: 6 + 14 }}>
                  <span className="ps-layer-eye">
                    <Eye size={12} />
                  </span>
                  <span className="ps-layer-chevron">
                    <span style={{ width: 12 }} />
                  </span>
                  <span
                    className="ps-layer-thumb"
                    style={{ background: "#6f8aa8" }}
                  >
                    <TypeIcon size={10} />
                  </span>
                  <span className="ps-layer-name">Text Layers ({textCount})</span>
                </div>
              )}
              {strokeCount > 0 && (
                <div className="ps-layer-row" style={{ paddingLeft: 6 + 14 }}>
                  <span className="ps-layer-eye">
                    <Eye size={12} />
                  </span>
                  <span className="ps-layer-chevron">
                    <span style={{ width: 12 }} />
                  </span>
                  <span
                    className="ps-layer-thumb"
                    style={{ background: "var(--ps-accent)" }}
                  >
                    <Brush size={10} />
                  </span>
                  <span className="ps-layer-name">Paint Strokes ({strokeCount})</span>
                </div>
              )}

              {/* Project / section layers */}
              {layers.map((l) => (
                <LayerRow
                  key={l.id}
                  layer={l}
                  depth={0}
                  hiddenIds={hiddenIds}
                  onToggle={onToggle}
                  onSelect={onSelect}
                />
              ))}

              {(strokeCount > 0 || textCount > 0) && (
                <div
                  className="ps-layer-row"
                  style={{ marginTop: 6, color: "var(--ps-text-dimmer)" }}
                  onClick={onClearCanvas}
                >
                  <span className="ps-layer-eye">
                    <Trash2 size={12} />
                  </span>
                  <span className="ps-layer-name">Clear canvas edits</span>
                </div>
              )}
            </div>
            <div className="ps-panel-foot">
              <select
                className="ps-blend-select"
                value={layerBlendMode.charAt(0).toUpperCase() + layerBlendMode.slice(1)}
                onChange={(e) => onLayerBlendModeChange(blendModeToCss(e.target.value))}
                aria-label="Layer blend mode"
              >
                {BLEND_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <span>Opacity:</span>
              <input
                className="ps-opacity-input"
                type="number"
                min={0}
                max={100}
                value={layerOpacity}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!isNaN(v)) onLayerOpacityChange(Math.max(0, Math.min(100, v)));
                }}
                aria-label="Layer opacity"
              />
              <span>%</span>
            </div>
          </div>
        </>
      )}

      {tab === "channels" && (
        <div className="ps-panel-section" style={{ flex: 1 }}>
          <div className="ps-panel-head">
            <span>RGB</span>
            <span style={{ fontSize: 10, color: "var(--ps-text-dim)" }}>8-bit</span>
          </div>
          <div className="ps-layers-list ps-scroll">
            <div className="ps-layer-row">
              <span className="ps-layer-eye"><Eye size={12} /></span>
              <span className="ps-layer-chevron"><span style={{ width: 12 }} /></span>
              <span className="ps-layer-thumb" style={{ background: "#e0e0e0" }}>
                <Square size={10} />
              </span>
              <span className="ps-layer-name">RGB</span>
            </div>
            {[
              { n: "Red", c: "#e06c6c" },
              { n: "Green", c: "#7ab06c" },
              { n: "Blue", c: "#6c8ce0" },
            ].map((c) => (
              <div className="ps-layer-row" key={c.n} style={{ paddingLeft: 6 + 14 }}>
                <span className="ps-layer-eye"><Eye size={12} /></span>
                <span className="ps-layer-chevron"><span style={{ width: 12 }} /></span>
                <span className="ps-layer-thumb" style={{ background: c.c }}>
                  <Square size={10} />
                </span>
                <span className="ps-layer-name">{c.n}</span>
              </div>
            ))}
            <div className="ps-layer-row" style={{ paddingLeft: 6 + 14 }}>
              <span className="ps-layer-eye"><EyeOff size={12} /></span>
              <span className="ps-layer-chevron"><span style={{ width: 12 }} /></span>
              <span className="ps-layer-thumb" style={{ background: "#3a3a3a" }}>
                <Square size={10} />
              </span>
              <span className="ps-layer-name">Alpha 1</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function buildDocLayers(
  mode: "design" | "pharma",
  hiddenProjects: Set<number>
): LayerDef[] {
  const visibleProjects = allProjects.filter(
    (p) => p.mode === "both" || p.mode === mode
  );

  const projectChildren: LayerDef[] = visibleProjects.map((p) => ({
    id: `proj-${p.id}`,
    name: p.title,
    type: "image" as const,
    thumbColor: p.accent,
    sectionId: `proj-card-${p.id}`,
    hidden: hiddenProjects.has(p.id),
  }));

  return [
    {
      id: "layer-contact",
      name: "Contact",
      type: "text",
      thumbColor: "#6f8aa8",
      sectionId: "contact",
    },
    {
      id: "layer-skills",
      name: "Skills & Expertise",
      type: "shape",
      thumbColor: "var(--ps-accent)",
      sectionId: "skills",
    },
    {
      id: "layer-projects",
      name: mode === "design" ? "Design Projects" : "Featured Projects",
      type: "group",
      thumbColor: "var(--ps-accent)",
      sectionId: "projects",
      children: projectChildren,
    },
    {
      id: "layer-intro",
      name: "Intro / Hero",
      type: "text",
      thumbColor: "var(--ps-accent)",
      sectionId: "intro",
    },
    {
      id: "layer-bg",
      name: "Background",
      type: "background",
      thumbColor: "#1f2937",
    },
  ];
}

function buildProjectLayers(project: Project): LayerDef[] {
  const children: LayerDef[] = [
    {
      id: "p-desc",
      name: "Description",
      type: "text",
      thumbColor: "#6f8aa8",
      sectionId: "p-detail-body",
    },
    {
      id: "p-process",
      name: "Process Notes",
      type: "adjustment",
      thumbColor: "var(--ps-accent)",
      sectionId: "p-detail-body",
    },
  ];

  if (project.timeline && project.timeline.length > 0) {
    project.timeline.forEach((ev, i) => {
      children.push({
        id: `p-sub-${i}`,
        name: ev.name,
        type: "group",
        thumbColor: project.accent,
        sectionId: `p-sub-${i}`,
        children: [
          {
            id: `p-sub-${i}-desc`,
            name: "Description",
            type: "text",
            thumbColor: "#6f8aa8",
          },
          {
            id: `p-sub-${i}-proc`,
            name: "Process",
            type: "adjustment",
            thumbColor: "var(--ps-accent)",
          },
        ],
      });
    });
  }

  return [
    {
      id: "p-meta",
      name: "Meta Info",
      type: "text",
      thumbColor: "#6f8aa8",
      sectionId: "p-detail-meta",
    },
    {
      id: "p-content",
      name: project.title,
      type: "group",
      thumbColor: project.accent,
      children,
    },
    {
      id: "p-cover",
      name: "Cover",
      type: "image",
      thumbColor: project.accent,
      sectionId: "p-detail-hero",
    },
    {
      id: "p-bg",
      name: "Background",
      type: "background",
      thumbColor: "#1f2937",
    },
  ];
}
