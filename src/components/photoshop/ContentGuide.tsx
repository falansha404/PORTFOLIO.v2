"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  User,
  FolderKanban,
  Award,
  Mail,
  Palette,
  ListOrdered,
  Brush,
  Calendar,
  FileCode2,
  ChevronRight,
  Lightbulb,
  Lock,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ContentGuideProps {
  open: boolean;
  onClose: () => void;
}

interface GuideSection {
  id: string;
  label: string;
  icon: LucideIcon;
  file: string;
  blurb: string;
  rows: { field: string; path: string; desc: string }[];
  tip?: string;
}

// Password required to view the "How to Edit Content" guide.
const GUIDE_PASSWORD = "46071275";

const SECTIONS: GuideSection[] = [
  {
    id: "profile",
    label: "Profile & Bio",
    icon: User,
    file: "src/lib/data.ts → profile",
    blurb:
      "Your name, role, years of experience, location and bio paragraph shown in the hero section.",
    rows: [
      { field: "Name", path: "profile.name", desc: "Shown as the big hero heading." },
      { field: "Role", path: "profile.role", desc: "Subtitle under the name (e.g. 'Graphic Designer · PharmD Student')." },
      { field: "Years", path: "profile.yearsExperience", desc: "Number rendered in the stat strip." },
      { field: "Specialties", path: "profile.specialties", desc: "Array of short tags shown as chips." },
      { field: "Location", path: "profile.location", desc: "Country/city shown in the about card." },
      { field: "Bio", path: "profile.bio", desc: "The full paragraph in the about section." },
    ],
    tip: "Keep the bio to ~2–3 sentences. It wraps inside the about card.",
  },
  {
    id: "projects",
    label: "Projects",
    icon: FolderKanban,
    file: "src/lib/data.ts → projects",
    blurb:
      "Each entry in the projects array becomes a card on the canvas. The first project (PHAI) also feeds the pharmacist-mode timeline.",
    rows: [
      { field: "Title", path: "projects[].title", desc: "Headline of the project card." },
      { field: "Category", path: "projects[].category", desc: "Small label above the title." },
      { field: "Year", path: "projects[].year", desc: "Year chip on the cover." },
      { field: "Client", path: "projects[].client", desc: "Who it was for (e.g. 'Freelance', 'PHAI')." },
      { field: "Tools", path: "projects[].tools", desc: "Array of tool names shown as chips." },
      { field: "Description", path: "projects[].description", desc: "Short summary on the card." },
      { field: "Process", path: "projects[].process", desc: "Longer text shown in the detail view." },
      { field: "Icon", path: "projects[].icon", desc: "Lucide icon name (e.g. 'shirt', 'package')." },
      { field: "Accent", path: "projects[].accent", desc: "Hex color tint for this project's UI." },
      { field: "Mode", path: "projects[].mode", desc: "'design' | 'pharma' | 'both' — which mode shows it." },
      { field: "Cover", path: "projects[].cover", desc: "Image URL in /public/projects/ (optional)." },
      { field: "Timeline", path: "projects[].timeline", desc: "Array of events (PHAI season uses 7)." },
    ],
    tip: "To add a 4th project, copy an existing object, give it a new id, and drop an image into /public/projects/.",
  },
  {
    id: "timeline",
    label: "Timeline Events",
    icon: Calendar,
    file: "src/lib/data.ts → projects[0].timeline",
    blurb:
      "The PHAI season timeline renders as 7 ordered cards. Order matters — do not reorder them unless you want to change the season flow.",
    rows: [
      { field: "Name", path: "timeline[].name", desc: "Event title (e.g. 'Opening', 'Merch')." },
      { field: "Tag", path: "timeline[].tag", desc: "Small category label." },
      { field: "Date", path: "timeline[].date", desc: "Display date label (e.g. 'Sep 2025')." },
      { field: "Description", path: "timeline[].description", desc: "Short blurb on the card." },
      { field: "Process", path: "timeline[].process", desc: "Longer text in the detail view." },
      { field: "Icon", path: "timeline[].icon", desc: "Lucide icon name for the event badge." },
      { field: "Accent", path: "timeline[].accent", desc: "Hex color for this event's card tint." },
      { field: "Deliverables", path: "timeline[].deliverables", desc: "Array of produced-asset chips." },
      { field: "Image", path: "timeline[].image", desc: "Thumbnail URL in /public/timeline/." },
      { field: "Gallery", path: "timeline[].gallery", desc: "Array of image URLs for the lightbox." },
    ],
    tip: "Drop event images into /public/timeline/ following the 01-opening.png, 02-merch.png naming.",
  },
  {
    id: "skills",
    label: "Skills",
    icon: Award,
    file: "src/lib/data.ts → designSkills / pharmaSkills",
    blurb:
      "Two skill groups — one shown in Designer mode, one in Pharmacist mode. Each group has categories with skill bars.",
    rows: [
      { field: "Category title", path: "[].title", desc: "Heading for the skill group (e.g. 'Design')." },
      { field: "Category icon", path: "[].icon", desc: "Lucide icon name for the group." },
      { field: "Skill name", path: "[].skills[].name", desc: "Label next to the progress bar." },
      { field: "Skill level", path: "[].skills[].level", desc: "Number 0–100 controlling the bar fill." },
    ],
    tip: "Levels animate from 0 to their value when scrolled into view. Keep numbers realistic (70–95).",
  },
  {
    id: "contact",
    label: "Contact Info",
    icon: Mail,
    file: "src/lib/data.ts → contact",
    blurb:
      "All the contact methods shown in the contact grid and the CV. These also feed the mailto:/tel: links.",
    rows: [
      { field: "Email", path: "contact.email", desc: "Used for the mailto: link + CV." },
      { field: "Phone", path: "contact.phone", desc: "Used for the tel: link + CV." },
      { field: "Instagram URL", path: "contact.instagram", desc: "Full URL to your IG profile." },
      { field: "Instagram handle", path: "contact.instagramHandle", desc: "Display text (e.g. '@falansha.designs')." },
      { field: "LinkedIn URL", path: "contact.linkedin", desc: "Full URL to your LinkedIn." },
      { field: "LinkedIn handle", path: "contact.linkedinHandle", desc: "Display text for LinkedIn." },
    ],
    tip: "The CV PDF is a static snapshot — after editing contact info, regenerate it via the pdf skill.",
  },
  {
    id: "swatches",
    label: "Theme Colors",
    icon: Palette,
    file: "src/lib/data.ts → swatches",
    blurb:
      "The accent color presets shown in the Swatches panel. Each defines a full tonal scale used across the UI.",
    rows: [
      { field: "id", path: "swatches[].id", desc: "Unique key (e.g. 'coral', 'mint')." },
      { field: "name", path: "swatches[].name", desc: "Label shown on hover." },
      { field: "accent", path: "swatches[].accent", desc: "Main hex color." },
      { field: "accentFaint", path: "swatches[].accentFaint", desc: "Very subtle background tint (rgba)." },
      { field: "accentSoft", path: "swatches[].accentSoft", desc: "Soft fill for chips/active states (rgba)." },
      { field: "glow", path: "swatches[].glow", desc: "Box-shadow glow color (rgba)." },
      { field: "blurb", path: "swatches[].blurb", desc: "Short mood description." },
    ],
    tip: "Adding a swatch automatically makes it available in the Swatches panel — no other wiring needed.",
  },
  {
    id: "brushes",
    label: "Brush Colors",
    icon: Brush,
    file: "src/lib/data.ts → brushColors",
    blurb:
      "The quick-pick color palette for the Brush tool, shown in the options bar.",
    rows: [
      { field: "Colors", path: "brushColors[]", desc: "Array of hex strings. First 8 are vibrant, last 2 are white/black." },
    ],
    tip: "The Eyedropper tool can sample any color on the canvas and adds it to a separate sampled-colors row.",
  },
  {
    id: "menus",
    label: "Menu Structure",
    icon: ListOrdered,
    file: "src/lib/data.ts → menuStructure",
    blurb:
      "The top menu bar (File / Edit / Image / Layer / Type / View / Window / Help). Each item maps to an action in PhotoshopUI.onMenuAction.",
    rows: [
      { field: "Label", path: "menuStructure[].label", desc: "Top-level menu name." },
      { field: "Items", path: "menuStructure[].items", desc: "Array of dropdown item labels." },
    ],
    tip: "When you add a new menu item, also add a case for it in PhotoshopUI.tsx → onMenuAction, otherwise clicking does nothing.",
  },
];

export function ContentGuide({ open, onClose }: ContentGuideProps) {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const [unlocked, setUnlocked] = useState(false);
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const section = SECTIONS.find((s) => s.id === active)!;
  const AIcon = section.icon;

  // Re-lock whenever the guide is closed (security: must re-enter password each time)
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setUnlocked(false);
        setPwd("");
        setError(false);
        setShowPwd(false);
        setShake(false);
      }, 220);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Auto-focus the password input when the gate opens
  useEffect(() => {
    if (open && !unlocked) {
      const t = setTimeout(() => inputRef.current?.focus(), 240);
      return () => clearTimeout(t);
    }
  }, [open, unlocked]);

  const submitPassword = () => {
    if (pwd === GUIDE_PASSWORD) {
      setUnlocked(true);
      setError(false);
      setPwd("");
    } else {
      setError(true);
      setShake(false);
      // retrigger shake animation
      requestAnimationFrame(() => setShake(true));
      // clear after the shake finishes
      setTimeout(() => {
        setPwd("");
        inputRef.current?.focus();
      }, 120);
    }
  };

  const onPwdKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitPassword();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ps-help-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          {unlocked ? (
            <motion.div
              className="ps-guide-modal"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="How to edit content guide"
            >
              <div className="ps-help-header">
                <div className="ps-help-title">
                  <FileCode2 size={16} />
                  <span>How to Edit Content</span>
                  <span className="ps-guide-unlocked-chip" title="Password verified">
                    <ShieldCheck size={11} />
                    Unlocked
                  </span>
                </div>
                <button
                  className="ps-help-close"
                  onClick={onClose}
                  aria-label="Close content guide"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="ps-guide-body">
                {/* Sidebar nav */}
                <nav className="ps-guide-nav" aria-label="Content guide sections">
                  {SECTIONS.map((s) => {
                    const SIcon = s.icon;
                    const isActive = s.id === active;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`ps-guide-nav-item ${isActive ? "active" : ""}`}
                        onClick={() => setActive(s.id)}
                        aria-pressed={isActive}
                      >
                        <span className="ps-guide-nav-icon">
                          <SIcon size={13} />
                        </span>
                        <span className="ps-guide-nav-label">{s.label}</span>
                        {isActive && <ChevronRight size={12} className="ps-guide-nav-arrow" />}
                      </button>
                    );
                  })}
                </nav>

                {/* Content panel */}
                <div className="ps-guide-content">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={section.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.16 }}
                      className="ps-guide-panel"
                    >
                      <div className="ps-guide-panel-head">
                        <span className="ps-guide-panel-icon">
                          <AIcon size={15} />
                        </span>
                        <div className="ps-guide-panel-titles">
                          <h3>{section.label}</h3>
                          <code className="ps-guide-file">{section.file}</code>
                        </div>
                      </div>
                      <p className="ps-guide-blurb">{section.blurb}</p>

                      <div className="ps-guide-table">
                        <div className="ps-guide-thead">
                          <span>Field</span>
                          <span>Path</span>
                          <span>What it controls</span>
                        </div>
                        <div className="ps-guide-tbody">
                          {section.rows.map((r) => (
                            <div key={r.field} className="ps-guide-trow">
                              <span className="ps-guide-tfield">{r.field}</span>
                              <code className="ps-guide-tpath">{r.path}</code>
                              <span className="ps-guide-tdesc">{r.desc}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {section.tip && (
                        <div className="ps-guide-tip">
                          <Lightbulb size={12} />
                          <span>{section.tip}</span>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
              <div className="ps-help-footer">
                <FileCode2 size={11} />
                <span>
                  All content lives in{" "}
                  <code className="ps-guide-inline-code">src/lib/data.ts</code> — edit
                  the file and the canvas updates on save.
                </span>
              </div>
            </motion.div>
          ) : (
            /* ---------- PASSWORD GATE ---------- */
            <motion.div
              className={`ps-guide-modal ps-guide-lock-modal ${shake ? "shake" : ""}`}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Enter password to view the content guide"
            >
              <div className="ps-help-header">
                <div className="ps-help-title">
                  <Lock size={16} />
                  <span>How to Edit Content</span>
                </div>
                <button
                  className="ps-help-close"
                  onClick={onClose}
                  aria-label="Close password prompt"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="ps-guide-lock-body">
                <motion.div
                  className="ps-guide-lock-ring"
                  initial={{ rotate: -8, scale: 0.8, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.05 }}
                >
                  <Lock size={26} />
                </motion.div>

                <h3 className="ps-guide-lock-title">Password required</h3>
                <p className="ps-guide-lock-sub">
                  This guide documents every editable field in the portfolio source.
                  Enter the password to unlock it.
                </p>

                <form
                  className="ps-guide-lock-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitPassword();
                  }}
                >
                  <div className={`ps-guide-lock-field ${error ? "has-error" : ""}`}>
                    <KeyRound size={14} className="ps-guide-lock-field-icon" />
                    <input
                      ref={inputRef}
                      type={showPwd ? "text" : "password"}
                      inputMode="numeric"
                      autoComplete="off"
                      spellCheck={false}
                      className="ps-guide-lock-input"
                      placeholder="Enter password"
                      value={pwd}
                      onChange={(e) => {
                        setPwd(e.target.value);
                        if (error) setError(false);
                      }}
                      onKeyDown={onPwdKey}
                      aria-label="Content guide password"
                      aria-invalid={error}
                    />
                    <button
                      type="button"
                      className="ps-guide-lock-eye"
                      onClick={() => setShowPwd((v) => !v)}
                      aria-label={showPwd ? "Hide password" : "Show password"}
                      tabIndex={-1}
                    >
                      {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        className="ps-guide-lock-error"
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -4, height: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        <AlertCircle size={13} />
                        <span>Incorrect password. Try again.</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="ps-guide-lock-actions">
                    <button
                      type="button"
                      className="ps-guide-lock-btn ghost"
                      onClick={onClose}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="ps-guide-lock-btn primary"
                      disabled={pwd.length === 0}
                    >
                      <span>Unlock</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </form>

                <div className="ps-guide-lock-hint">
                  <ShieldCheck size={11} />
                  <span>The guide re-locks every time it is closed.</span>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
