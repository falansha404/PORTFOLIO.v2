"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Lock, ShieldCheck, Image as ImageIcon, FolderPlus, Type,
  ChevronRight, AlertTriangle, CheckCircle2, Copy, Eye, EyeOff, KeyRound,
} from "lucide-react";

interface AdminGuideDialogProps {
  open: boolean;
  onClose: () => void;
}

const ADMIN_PASSWORD = "46071275";

type Section = "password" | "guide";

interface GuideStep {
  num: string;
  title: string;
  body: string;
  code?: string;
  path?: string;
}

interface GuideSection {
  id: string;
  icon: typeof ImageIcon;
  label: string;
  blurb: string;
  steps: GuideStep[];
  tips?: string[];
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "replace-pictures",
    icon: ImageIcon,
    label: "Replace project & timeline pictures",
    blurb:
      "Swap cover images, gallery shots, and timeline thumbnails without touching code.",
    steps: [
      {
        num: "1",
        title: "Locate the image folders",
        body:
          "All portfolio images live in the public/ folder. Projects use /public/projects/ and timeline events use /public/timeline/. Keep the same folder structure to avoid breaking references.",
        path: "public/projects/phai-cover.png\npublic/timeline/01-opening.png",
      },
      {
        num: "2",
        title: "Keep the same filename (easiest)",
        body:
          "The data file references images by path. The fastest swap is to overwrite the existing file with your new image using the exact same name. Restart the dev server (or hard-refresh) to see the change.",
        code: "# keep the name, replace the bytes\ncp /path/to/new-cover.png public/projects/phai-cover.png",
      },
      {
        num: "3",
        title: "Or use a new filename + edit data.ts",
        body:
          "Drop your new image into the folder, then open src/lib/data.ts and update the cover (or gallery) field for the relevant project/timeline event to point at the new path.",
        code: '// in src/lib/data.ts\ncover: "/projects/my-new-cover.png",\ngallery: [\n  "/projects/my-new-cover.png",\n  "/projects/detail-1.png",\n],',
      },
      {
        num: "4",
        title: "Recommended image specs",
        body:
          "Covers: 1600×1000 px PNG/JPG, ≤ 400 KB. Timeline thumbnails: 1200×800 px. Optimize with TinyPNG or squoosh.app before uploading for fast loads.",
      },
    ],
    tips: [
      "Always keep a backup of the original images.",
      "Use descriptive filenames (e.g. phai-opening-stage.png) so future edits are obvious.",
      "If an image path is wrong, the card falls back to its gradient background — a quick visual cue.",
    ],
  },
  {
    id: "add-project",
    icon: FolderPlus,
    label: "Add a new project",
    blurb:
      "Create a new entry in the projects array. The portfolio picks it up automatically.",
    steps: [
      {
        num: "1",
        title: "Open the data file",
        body:
          "All projects are defined in src/lib/data.ts inside the `projects` array. Each project is an object that follows the Project interface.",
        path: "src/lib/data.ts → export const projects = [ … ]",
      },
      {
        num: "2",
        title: "Copy an existing project as a template",
        body:
          "Duplicate the last object in the array and change its fields. This keeps the shape consistent and avoids missing required keys.",
        code: `{
  id: 4,                         // unique, one higher than the last
  title: "My New Project",
  category: "Brand Identity",
  year: "2025",
  client: "Client Name",
  tools: ["Photoshop", "Illustrator"],
  description: "One-line summary shown on the card.",
  process: "Longer paragraph shown inside the project detail.",
  icon: "sparkles",               // any lucide-react icon name, kebab-case
  bg: "linear-gradient(135deg, #2dd4bf 0%, #0ea5e9 100%)",
  accent: "#2dd4bf",
  mode: "design",                 // "design" | "pharma" | "both"
  cover: "/projects/my-cover.png",
  gallery: ["/projects/my-cover.png"],
  // optional: a timeline of sub-events
  timeline: [
    {
      name: "Kickoff",
      tag: "Phase 1",
      date: "Jan 2025",
      description: "What happened.",
      process: "How it was done.",
      icon: "sparkles",
      accent: "#2dd4bf",
      image: "/timeline/my-event.png",
    },
  ],
},`,
      },
      {
        num: "3",
        title: "Pick the right mode",
        body:
          "Set mode: \"design\" to show the project only in Designer mode, \"pharma\" for Pharmacist mode, or \"both\" to show it in either. The mode toggle in the top bar filters the grid accordingly.",
      },
      {
        num: "4",
        title: "Choose an icon",
        body:
          "The icon field takes a lucide-react icon name in kebab-case (e.g. \"building-2\", \"pill\", \"brush\", \"sparkles\"). Browse icons at lucide.dev. If the name is invalid, the card falls back to a default icon.",
      },
      {
        num: "5",
        title: "Save & refresh",
        body:
          "Save the file. With the dev server running, the browser hot-reloads automatically — your new project appears in the grid instantly. No build step needed.",
      },
    ],
    tips: [
      "Project IDs must be unique. Re-using an id will overwrite the wrong card.",
      "The PHAI timeline order is critical — keep the 7 events in their existing sequence.",
      "Leave the cover field out (or set to \"\") to use the gradient background only.",
    ],
  },
  {
    id: "change-text",
    icon: Type,
    label: "Change text & copy",
    blurb:
      "Edit headlines, descriptions, contact info, menu items, and skill labels.",
    steps: [
      {
        num: "1",
        title: "All copy lives in data.ts",
        body:
          "Open src/lib/data.ts. It exports typed constants (projects, skills, timeline, contact, menuStructure, etc.). Edit the string values directly — TypeScript will warn you if you break the shape.",
        path: "src/lib/data.ts",
      },
      {
        num: "2",
        title: "Update contact details",
        body:
          "Find the `contact` export near the top of data.ts and replace the email, phone, LinkedIn, and Instagram URLs with your own.",
        code: `export const contact = {
  email: "you@example.com",
  phone: "+20 …",
  linkedin: "https://linkedin.com/in/your-handle",
  instagram: "https://instagram.com/your-handle",
};`,
      },
      {
        num: "3",
        title: "Edit the hero / intro text",
        body:
          "The big headline and tagline on the canvas come from the `intro` export. Tweak the name, role, and tagline strings there.",
      },
      {
        num: "4",
        title: "Edit menu items",
        body:
          "The top menu bar is driven by `menuStructure`. You can rename items or add new ones — but if you add a new item, also handle it in PhotoshopUI.tsx's onMenuAction switch statement.",
        code: `// src/lib/data.ts
{ label: "Help", items: [
  "Keyboard Shortcuts…",
  "About Photoshop Portfolio",
  "Admin Guide…",          // ← new item
] }`,
      },
      {
        num: "5",
        title: "Edit skill bars & stats",
        body:
          "Skill names and percentages live in the `skills` export. Stats (years of experience, projects count, etc.) live in `stats`. Change the numbers and labels there.",
      },
      {
        num: "6",
        title: "Save & verify",
        body:
          "Save the file. Hot-reload pushes the new text to the browser immediately. Double-check the canvas and any project detail pages for layout overflow if you wrote something much longer.",
      },
    ],
    tips: [
      "Keep descriptions concise — long copy can overflow the card layouts on mobile.",
      "Use straight quotes (\") inside strings, or escape curly quotes, to avoid TS errors.",
      "If you rename a menu item, search the codebase for the old string to update its handler.",
    ],
  },
];

export function AdminGuideDialog({ open, onClose }: AdminGuideDialogProps) {
  const [section, setSection] = useState<Section>("password");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [activeGuide, setActiveGuide] = useState<string>(GUIDE_SECTIONS[0].id);
  const [copied, setCopied] = useState<string | null>(null);
  const pwdRef = useRef<HTMLInputElement | null>(null);

  // Reset state whenever the dialog is (re)opened
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setSection("password");
      setPwd("");
      setError(null);
      setShowPwd(false);
      setAttempts(0);
      setActiveGuide(GUIDE_SECTIONS[0].id);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (open && section === "password") {
      const t = window.setTimeout(() => pwdRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [open, section]);

  const submitPwd = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd === ADMIN_PASSWORD) {
      setSection("guide");
      setError(null);
    } else {
      setAttempts((a) => a + 1);
      setError("Incorrect password. Access denied.");
      setPwd("");
      pwdRef.current?.focus();
    }
  };

  const copyCode = (code: string, key: string) => {
    try {
      navigator.clipboard?.writeText(code);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      /* ignore */
    }
  };

  const activeSection = GUIDE_SECTIONS.find((s) => s.id === activeGuide) ?? GUIDE_SECTIONS[0];
  const AIcon = activeSection.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ps-welcome-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="ps-welcome-dialog ps-admin-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Admin guide"
          >
            <button
              type="button"
              className="ps-welcome-close"
              onClick={onClose}
              aria-label="Close admin guide"
            >
              <X size={16} />
            </button>

            {section === "password" && (
              <motion.form
                className="ps-admin-pwd"
                onSubmit={submitPwd}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="ps-admin-pwd-logo"
                  initial={{ rotate: -8, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                >
                  <Lock size={26} />
                </motion.div>
                <span className="ps-welcome-eyebrow">Restricted Area · Admin Only</span>
                <h2>Admin Guide Access</h2>
                <p>
                  This guide contains instructions for editing the portfolio&apos;s
                  content — replacing images, adding projects, and changing text.
                  Enter the admin password to continue.
                </p>

                <div className="ps-admin-pwd-field">
                  <KeyRound size={14} className="ps-admin-pwd-prefix" />
                  <input
                    ref={pwdRef}
                    type={showPwd ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="off"
                    value={pwd}
                    onChange={(e) => {
                      setPwd(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter password"
                    aria-label="Admin password"
                    className="ps-admin-pwd-input"
                  />
                  <button
                    type="button"
                    className="ps-admin-pwd-toggle"
                    onClick={() => setShowPwd((s) => !s)}
                    aria-label={showPwd ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPwd ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      className="ps-admin-pwd-error"
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      role="alert"
                    >
                      <AlertTriangle size={12} />
                      <span>{error}</span>
                      {attempts >= 3 && (
                        <span className="ps-admin-pwd-hint">
                          Hint: 8-digit code.
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  className="ps-admin-pwd-submit"
                  disabled={!pwd}
                >
                  <ShieldCheck size={14} />
                  <span>Unlock Guide</span>
                </button>

                <div className="ps-admin-pwd-note">
                  <Lock size={10} />
                  <span>
                    Unauthorized access attempts are not logged. This gate exists
                    only to keep editing instructions away from casual visitors.
                  </span>
                </div>
              </motion.form>
            )}

            {section === "guide" && (
              <motion.div
                className="ps-admin-guide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <div className="ps-welcome-hero ps-admin-guide-hero">
                  <motion.div
                    className="ps-welcome-logo ps-admin-guide-logo"
                    initial={{ rotate: -8, scale: 0.8 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <ShieldCheck size={28} />
                  </motion.div>
                  <div className="ps-welcome-titleblock">
                    <span className="ps-welcome-eyebrow">Admin Guide · Unlocked</span>
                    <h2>Edit your portfolio</h2>
                    <p>
                      Step-by-step instructions for replacing pictures, adding a
                      new project, and changing the text. Pick a topic on the
                      left, follow the steps on the right.
                    </p>
                  </div>
                </div>

                <div className="ps-admin-guide-layout">
                  {/* Sidebar */}
                  <nav className="ps-admin-guide-nav" aria-label="Admin guide sections">
                    {GUIDE_SECTIONS.map((s) => {
                      const SIcon = s.icon;
                      const active = s.id === activeGuide;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className={`ps-admin-guide-nav-item ${active ? "active" : ""}`}
                          onClick={() => setActiveGuide(s.id)}
                          aria-current={active ? "true" : undefined}
                        >
                          <span className="ps-admin-guide-nav-icon">
                            <SIcon size={14} />
                          </span>
                          <span className="ps-admin-guide-nav-body">
                            <strong>{s.label}</strong>
                            <span>{s.blurb}</span>
                          </span>
                          <ChevronRight
                            size={13}
                            className="ps-admin-guide-nav-arrow"
                          />
                        </button>
                      );
                    })}
                  </nav>

                  {/* Content */}
                  <div className="ps-admin-guide-content">
                    <div className="ps-admin-guide-content-head">
                      <span className="ps-admin-guide-content-icon">
                        <AIcon size={15} />
                      </span>
                      <div>
                        <strong>{activeSection.label}</strong>
                        <span>{activeSection.blurb}</span>
                      </div>
                    </div>

                    <ol className="ps-admin-guide-steps">
                      {activeSection.steps.map((step) => (
                        <li className="ps-admin-guide-step" key={step.num}>
                          <div className="ps-admin-guide-step-num">{step.num}</div>
                          <div className="ps-admin-guide-step-body">
                            <strong>{step.title}</strong>
                            <p>{step.body}</p>
                            {step.path && (
                              <div className="ps-admin-guide-path">
                                <span className="ps-admin-guide-path-label">file</span>
                                <code>{step.path}</code>
                              </div>
                            )}
                            {step.code && (
                              <div className="ps-admin-guide-code">
                                <button
                                  type="button"
                                  className="ps-admin-guide-copy"
                                  onClick={() => copyCode(step.code!, `${activeSection.id}-${step.num}`)}
                                  aria-label="Copy code"
                                >
                                  {copied === `${activeSection.id}-${step.num}` ? (
                                    <CheckCircle2 size={12} />
                                  ) : (
                                    <Copy size={12} />
                                  )}
                                  <span>{copied === `${activeSection.id}-${step.num}` ? "Copied" : "Copy"}</span>
                                </button>
                                <pre><code>{step.code}</code></pre>
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>

                    {activeSection.tips && activeSection.tips.length > 0 && (
                      <div className="ps-admin-guide-tips">
                        <div className="ps-admin-guide-tips-head">
                          <AlertTriangle size={12} />
                          <strong>Watch out for</strong>
                        </div>
                        <ul>
                          {activeSection.tips.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="ps-welcome-footer ps-admin-guide-footer">
                  <span className="ps-about-version">
                    <ShieldCheck size={11} /> Admin session · close this dialog to lock again
                  </span>
                  <button
                    type="button"
                    className="ps-admin-guide-lock-btn"
                    onClick={() => {
                      setSection("password");
                      setPwd("");
                      setError(null);
                    }}
                  >
                    <Lock size={12} />
                    <span>Lock again</span>
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
