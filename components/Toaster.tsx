"use client";

import { useEffect } from "react";
import { useUI } from "@/lib/store";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts, dismissToast } = useUI();

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) => setTimeout(() => dismissToast(t.id), 4000));
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismissToast]);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="glass flex items-start gap-3 rounded-xl p-4 shadow-glass animate-in slide-in-from-bottom-4"
        >
          {t.type === "success" && <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400" />}
          {t.type === "error" && <XCircle className="mt-0.5 h-5 w-5 text-rose-400" />}
          {t.type === "info" && <Info className="mt-0.5 h-5 w-5 text-neon-cyan" />}
          <p className={cn("flex-1 text-sm text-slate-100")}>{t.title}</p>
          <button onClick={() => dismissToast(t.id)} className="text-slate-500 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
