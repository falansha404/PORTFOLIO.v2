"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { X, CheckCircle2, Info, AlertCircle, Sparkles } from "lucide-react";

export type ToastType = "info" | "success" | "accent" | "warning";

interface ToastData {
  id: string;
  message: string;
  type: ToastType;
}

// Use custom events instead of mutable external arrays (React purity rule)
export function showToast(message: string, type: ToastType = "info") {
  const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  window.dispatchEvent(
    new CustomEvent("ps-toast", { detail: { id, message, type } })
  );
  // Auto-remove after 2.5s
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent("ps-toast-remove", { detail: id }));
  }, 2500);
}

const iconMap: Record<ToastType, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  accent: Sparkles,
  warning: AlertCircle,
};

export function PSToasts() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    const onAdd = (e: Event) => {
      const detail = (e as CustomEvent<ToastData>).detail;
      setToasts((prev) => [...prev, detail]);
    };
    const onRemove = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setToasts((prev) => prev.filter((t) => t.id !== id));
    };
    window.addEventListener("ps-toast", onAdd);
    window.addEventListener("ps-toast-remove", onRemove);
    return () => {
      window.removeEventListener("ps-toast", onAdd);
      window.removeEventListener("ps-toast-remove", onRemove);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    window.dispatchEvent(new CustomEvent("ps-toast-remove", { detail: id }));
  };

  return (
    <div className="ps-toast-container">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = iconMap[t.type];
          return (
            <motion.div
              key={t.id}
              className={`ps-toast ps-toast-${t.type}`}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
            >
              <Icon size={14} />
              <span className="ps-toast-msg">{t.message}</span>
              <button
                className="ps-toast-close"
                onClick={() => removeToast(t.id)}
              >
                <X size={12} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
