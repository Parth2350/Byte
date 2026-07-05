import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely (shadcn convention). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Short, URL-safe random id (no external dep). */
export function nanoid(size = 10) {
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let id = "";
  for (let i = 0; i < size; i++) {
    id += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return id;
}

/** Deterministic colourful gradient from a string (for avatars / team cards). */
export function gradientFromString(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const h1 = Math.abs(hash) % 360;
  const h2 = (h1 + 60) % 360;
  return `linear-gradient(135deg, hsl(${h1} 90% 60%), hsl(${h2} 85% 55%))`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function classFor(status: string) {
  const map: Record<string, string> = {
    WAITING: "text-amber-300 bg-amber-500/10 border-amber-500/30",
    SUGGESTED: "text-sky-300 bg-sky-500/10 border-sky-500/30",
    PENDING_CONFIRMATION: "text-violet-300 bg-violet-500/10 border-violet-500/30",
    APPROVED: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
    REJECTED: "text-rose-300 bg-rose-500/10 border-rose-500/30",
    DRAFT: "text-slate-300 bg-slate-500/10 border-slate-500/30",
    SUBMITTED: "text-sky-300 bg-sky-500/10 border-sky-500/30",
    UNDER_REVIEW: "text-amber-300 bg-amber-500/10 border-amber-500/30",
    QUALIFIED: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
    WINNER: "text-yellow-300 bg-yellow-500/10 border-yellow-500/30",
  };
  return map[status] ?? "text-slate-300 bg-slate-500/10 border-slate-500/30";
}
