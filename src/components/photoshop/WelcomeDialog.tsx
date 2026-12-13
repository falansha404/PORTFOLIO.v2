"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Sparkles, FlaskConical, Building2, Keyboard, ArrowRight,
  Brush, Pill, Mail, Linkedin, Instagram,
} from "lucide-react";
import { contact } from "@/lib/data";

interface WelcomeDialogProps {
  open: boolean;
  onClose: () => void;
  onOpenDesigner: () => void;
  onOpenPharmacist: () => void;
  onOpenHelp: () => void;
}

const STORAGE_KEY = "ps-welcome-dismissed";

export function isWelcomeDismissed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissWelcome() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function WelcomeDialog({
  open, onClose, onOpenDesigner, onOpenPharmacist, onOpenHelp,
}: WelcomeDialogProps) {
  const [dontShow, setDontShow] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);

  // Reset checkbox when the dialog opens (React's "adjust state when prop changes" pattern).
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDontShow(false);
  }

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dontShow) dismissWelcome();
        onClose();
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, dontShow, onClose]);

  const handleClose = () => {
    if (dontShow) dismissWelcome();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ps-welcome-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
        >
          <motion.div
            className="ps-welcome-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to Photoshop Portfolio"
          >
            <button
              type="button"
              className="ps-welcome-close"
              onClick={handleClose}
              aria-label="Close welcome dialog"
            >
              <X size={16} />
            </button>

            <div className="ps-welcome-hero">
              <motion.div
                className="ps-welcome-logo"
                initial={{ rotate: -8, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              >
                Ae
              </motion.div>
              <div className="ps-welcome-titleblock">
                <span className="ps-welcome-eyebrow">Photoshop Portfolio</span>
                <h2>Welcome, friend</h2>
                <p>
                  An interactive playground simulating Adobe Photoshop — explore{" "}
                  <strong>Abdullah Emad's</strong> design &amp; pharmacy work.
                  Pick a starting point below, or just close this and explore freely.
                </p>
              </div>
            </div>

            <div className="ps-welcome-templates">
              <button
                type="button"
                className="ps-welcome-tpl design"
                onClick={() => { onOpenDesigner(); handleClose(); }}
              >
                <span className="ps-welcome-tpl-icon"><Brush size={20} /></span>
                <span className="ps-welcome-tpl-body">
                  <strong>Designer Mode</strong>
                  <span>3 design projects · tools · brushes</span>
                </span>
                <ArrowRight size={16} className="ps-welcome-tpl-arrow" />
              </button>

              <button
                type="button"
                className="ps-welcome-tpl pharma"
                onClick={() => { onOpenPharmacist(); handleClose(); }}
              >
                <span className="ps-welcome-tpl-icon"><Pill size={20} /></span>
                <span className="ps-welcome-tpl-body">
                  <strong>Pharmacist Mode</strong>
                  <span>PHAI Season 2025/2026 · health campaigns</span>
                </span>
                <ArrowRight size={16} className="ps-welcome-tpl-arrow" />
              </button>

              <button
                type="button"
                className="ps-welcome-tpl help"
                onClick={() => { onOpenHelp(); handleClose(); }}
              >
                <span className="ps-welcome-tpl-icon"><Keyboard size={20} /></span>
                <span className="ps-welcome-tpl-body">
                  <strong>Keyboard Shortcuts</strong>
                  <span>Learn the 19 shortcuts that power this workspace</span>
                </span>
                <ArrowRight size={16} className="ps-welcome-tpl-arrow" />
              </button>
            </div>

            <div className="ps-welcome-features">
              <div className="ps-welcome-feat">
                <Sparkles size={13} /> 8 working tools
              </div>
              <div className="ps-welcome-feat">
                <Building2 size={13} /> 7-event PHAI timeline
              </div>
              <div className="ps-welcome-feat">
                <FlaskConical size={13} /> Designer ↔ Pharmacist toggle
              </div>
              <div className="ps-welcome-feat">
                <Brush size={13} /> Real paint &amp; text on canvas
              </div>
            </div>

            <div className="ps-welcome-footer">
              <label className="ps-welcome-check">
                <input
                  type="checkbox"
                  checked={dontShow}
                  onChange={(e) => setDontShow(e.target.checked)}
                />
                <span>Don't show this again</span>
              </label>
              <div className="ps-welcome-links">
                <a href={`mailto:${contact.email}`} title="Email">
                  <Mail size={13} />
                </a>
                <a href={contact.linkedin} target="_blank" rel="noreferrer" title="LinkedIn">
                  <Linkedin size={13} />
                </a>
                <a href={contact.instagram} target="_blank" rel="noreferrer" title="Instagram">
                  <Instagram size={13} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
