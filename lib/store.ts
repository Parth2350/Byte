"use client";

import { create } from "zustand";

interface UIState {
  mobileMenuOpen: boolean;
  setMobileMenu: (open: boolean) => void;

  // lightweight client-side notification toasts
  toasts: { id: string; title: string; type: "success" | "error" | "info" }[];
  pushToast: (title: string, type?: "success" | "error" | "info") => void;
  dismissToast: (id: string) => void;
}

export const useUI = create<UIState>((set) => ({
  mobileMenuOpen: false,
  setMobileMenu: (open) => set({ mobileMenuOpen: open }),

  toasts: [],
  pushToast: (title, type = "info") =>
    set((s) => ({
      toasts: [...s.toasts, { id: Math.random().toString(36).slice(2), title, type }],
    })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
