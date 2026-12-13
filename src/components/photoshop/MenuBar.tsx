"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Moon, Sun, Layers as LayersIcon, Volume2, VolumeX, Menu, X, ChevronRight,
} from "lucide-react";
import { menuStructure } from "@/lib/data";

interface MenuBarProps {
  mode: "design" | "pharma";
  onSwitchMode: () => void;
  dark: boolean;
  onToggleDark: () => void;
  onToggleRightPanel: () => void;
  rightPanelOpen: boolean;
  onMenuAction: (action: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function MenuBar({
  mode,
  onSwitchMode,
  dark,
  onToggleDark,
  onToggleRightPanel,
  rightPanelOpen,
  onMenuAction,
  soundEnabled,
  onToggleSound,
}: MenuBarProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(null);
        setMobileOpen(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleItem = (label: string) => {
    onMenuAction(label);
    setOpen(null);
    setMobileOpen(null);
  };

  return (
    <div className="ps-menubar" ref={ref}>
      {/* Mobile hamburger — only visible ≤640px. Opens a sheet with all menus. */}
      <button
        type="button"
        className="ps-mobile-menu-btn"
        aria-label="Open menu"
        aria-expanded={!!mobileOpen}
        onClick={() => setMobileOpen((o) => (o === null ? menuStructure[0].label : null))}
      >
        {mobileOpen ? <X size={16} /> : <Menu size={16} />}
      </button>

      <div className="ps-brand">
        <img
          className="ps-brand-logo"
          src="/brand-mark.png"
          alt="Falansha logo"
          width={44}
          height={24}
        />
        <div className="flex flex-col leading-tight">
          <span className="ps-brand-name">Photoshop</span>
          <span className="ps-brand-sub">Abdullah Emad</span>
        </div>
      </div>

      {menuStructure.map((m) => (
        <div
          key={m.label}
          className={`ps-menu-item ${open === m.label ? "open" : ""}`}
          data-menu={m.label.toLowerCase()}
          onClick={() => setOpen((o) => (o === m.label ? null : m.label))}
          onMouseEnter={() => open && setOpen(m.label)}
        >
          {m.label}
          <AnimatePresence>
            {open === m.label && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.12 }}
                className="ps-menu-dropdown"
              >
                {m.items.map((it) => (
                  <div
                    key={it}
                    className="ps-menu-dropdown-item"
                    onClick={() => handleItem(it)}
                  >
                    <span>{it}</span>
                    {it === "Zoom In" && <span className="shortcut">⌘+</span>}
                    {it === "Zoom Out" && <span className="shortcut">⌘-</span>}
                    {it === "Fit on Screen" && <span className="shortcut">⌘0</span>}
                    {it === "Actual Pixels" && <span className="shortcut">⌘0</span>}
                    {it === "Undo" && <span className="shortcut">⌘Z</span>}
                    {it === "Redo" && <span className="shortcut">⇧⌘Z</span>}
                    {it === "Rulers" && <span className="shortcut">view</span>}
                    {it === "Guides" && <span className="shortcut">view</span>}
                    {it === "Grid" && <span className="shortcut">⌘G</span>}
                    {it === "Save" && <span className="shortcut">⌘S</span>}
                    {it === "Snap" && <span className="shortcut">⇧+S</span>}
                    {it === "Adjustments…" && <span className="shortcut">⌘U</span>}
                    {it === "History" && <span className="shortcut">⌘H</span>}
                    {it === "Rotate Canvas" && <span className="shortcut">⌘R</span>}
                    {it === "Welcome Screen" && <span className="shortcut">window</span>}
                    {it === "Keyboard Shortcuts…" && <span className="shortcut">?</span>}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {/* Mobile menu sheet — slides down below the menubar. Only visible ≤640px. */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="ps-mobile-menu-sheet"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            role="menu"
            aria-label="Menu"
          >
            <div className="ps-mobile-menu-tabs">
              {menuStructure.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  className={`ps-mobile-menu-tab ${mobileOpen === m.label ? "active" : ""}`}
                  onClick={() => setMobileOpen(m.label)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="ps-mobile-menu-items">
              {(menuStructure.find((m) => m.label === mobileOpen)?.items ?? []).map((it) => (
                <button
                  key={it}
                  type="button"
                  className="ps-mobile-menu-item"
                  onClick={() => handleItem(it)}
                >
                  <span>{it}</span>
                  <ChevronRight size={13} className="ps-mobile-menu-item-arrow" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="ps-spacer" />

      <button
        type="button"
        className={`ps-mode-pill ${mode === "pharma" ? "pharma" : ""}`}
        data-mode={mode}
        title="Switch Designer ↔ Pharmacist mode (Ctrl+M)"
        aria-label="Switch Designer and Pharmacist mode"
        onClick={onSwitchMode}
      >
        <span
          className={`ps-mode-btn ${mode === "design" ? "active" : ""}`}
          aria-hidden="true"
          data-short="Designer"
        >
          Designer
        </span>
        <span
          className={`ps-mode-btn ${mode === "pharma" ? "active" : ""}`}
          aria-hidden="true"
          data-short="Pharma"
        >
          Pharmacist
        </span>
        <span
          className="ps-mode-thumb"
          aria-hidden="true"
        />
      </button>

      <button
        className={`ps-icon-btn ${soundEnabled ? "active" : ""}`}
        onClick={onToggleSound}
        title={soundEnabled ? "Mute UI sounds" : "Enable UI sounds"}
        aria-label="Toggle UI sounds"
        aria-pressed={soundEnabled}
      >
        {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
      </button>

      <button
        className={`ps-icon-btn ${dark ? "active" : ""}`}
        onClick={onToggleDark}
        title={dark ? "Switch to light mode" : "Switch to dark mode"}
        aria-label="Toggle dark mode"
      >
        {dark ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      <button
        className={`ps-icon-btn ${rightPanelOpen ? "active" : ""}`}
        onClick={onToggleRightPanel}
        title="Toggle layers panel"
        aria-label="Toggle layers panel"
      >
        <LayersIcon size={15} />
      </button>
    </div>
  );
}
