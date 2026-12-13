"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Sparkles, Eye, Compass, Layers, Brush, Pill, Heart, Target, Mail, Linkedin,
} from "lucide-react";
import { contact } from "@/lib/data";

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
}

const VISION_PILLARS = [
  {
    icon: Compass,
    title: "The Vision",
    body: "To prove that a creative mind and a scientific mind are not rivals — they are two lenses on the same world. This portfolio is the meeting point of design and pharmacy, where pixels and prescriptions speak the same language of care.",
  },
  {
    icon: Target,
    title: "The Mission",
    body: "To craft visual identities that move people, and to deliver healthcare campaigns that genuinely reach communities — bridging the gap between what looks good and what does good.",
  },
  {
    icon: Layers,
    title: "The Approach",
    body: "Every project is treated like a layered Photoshop file: research is the background, ideation is the mid-tones, and execution is the highlight. Nothing ships until every layer is intentional.",
  },
];

const DUALITY = [
  {
    icon: Brush,
    label: "Designer",
    tint: "rgba(45,212,191,0.15)",
    color: "#2dd4bf",
    border: "rgba(45,212,191,0.35)",
    points: ["Brand identity", "Event media", "Photography", "Visual systems"],
  },
  {
    icon: Pill,
    label: "Pharmacist",
    tint: "rgba(251,113,133,0.15)",
    color: "#fb7185",
    border: "rgba(251,113,133,0.35)",
    points: ["Public health", "Patient care", "Outreach", "Health literacy"],
  },
];

export function AboutDialog({ open, onClose }: AboutDialogProps) {
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) setPrevOpen(open);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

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
            className="ps-welcome-dialog ps-about-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="About this portfolio"
          >
            <button
              type="button"
              className="ps-welcome-close"
              onClick={onClose}
              aria-label="Close about dialog"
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
                <span className="ps-welcome-eyebrow">About · Photoshop Portfolio</span>
                <h2>Two minds, one canvas</h2>
                <p>
                  An interactive portfolio that turns a résumé into a living
                  workspace. <strong>Abdullah Emad</strong> lives at the
                  intersection of design and pharmacy — this site is the place
                  where both halves finally meet.
                </p>
              </div>
            </div>

            {/* Vision / Mission / Approach pillars */}
            <div className="ps-about-pillars">
              {VISION_PILLARS.map((p) => {
                const PIcon = p.icon;
                return (
                  <div className="ps-about-pillar" key={p.title}>
                    <div className="ps-about-pillar-head">
                      <span className="ps-about-pillar-icon">
                        <PIcon size={14} />
                      </span>
                      <strong>{p.title}</strong>
                    </div>
                    <p>{p.body}</p>
                  </div>
                );
              })}
            </div>

            {/* Duality cards */}
            <div className="ps-about-duality">
              {DUALITY.map((d) => {
                const DIcon = d.icon;
                return (
                  <div
                    className="ps-about-dual-card"
                    key={d.label}
                    style={{
                      background: d.tint,
                      borderColor: d.border,
                      color: d.color,
                    }}
                  >
                    <div className="ps-about-dual-head">
                      <DIcon size={16} />
                      <strong style={{ color: d.color }}>{d.label}</strong>
                    </div>
                    <ul className="ps-about-dual-list">
                      {d.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Why Photoshop */}
            <div className="ps-about-why">
              <div className="ps-about-why-head">
                <Eye size={13} />
                <strong>Why a Photoshop interface?</strong>
              </div>
              <p>
                Design is iterative — and so is learning. By framing the
                portfolio as a Photoshop workspace, visitors don&apos;t just
                <em> read</em> about Abdullah&apos;s work, they <em>use</em> the
                tools he uses every day: brushes that paint, layers that stack,
                a swatch panel that remembers his palette. The medium becomes
                part of the message.
              </p>
              <p>
                Toggle between <strong>Designer</strong> and{" "}
                <strong>Pharmacist</strong> modes (Ctrl+M) to see how the same
                person shifts between creative direction and clinical
                responsibility — two disciplines that, at their best, are both
                about <Heart size={11} className="ps-about-inline-icon" /> caring
                for people.
              </p>
            </div>

            <div className="ps-welcome-footer">
              <span className="ps-about-version">
                <Sparkles size={11} /> v2025.1 · Built with Next.js · Photoshop UI
              </span>
              <div className="ps-welcome-links">
                <a href={`mailto:${contact.email}`} title="Email">
                  <Mail size={13} />
                </a>
                <a href={contact.linkedin} target="_blank" rel="noreferrer" title="LinkedIn">
                  <Linkedin size={13} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
