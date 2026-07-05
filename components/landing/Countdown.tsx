"use client";

import { Fragment, useEffect, useState } from "react";
import { EVENT } from "@/lib/event-config";

function diff(target: number) {
  const d = Math.max(0, target - Date.now());
  return {
    days: Math.floor(d / 86400000),
    hours: Math.floor((d / 3600000) % 24),
    minutes: Math.floor((d / 60000) % 60),
    seconds: Math.floor((d / 1000) % 60),
  };
}

export function Countdown() {
  const target = new Date(EVENT.startDate).getTime();
  const [t, setT] = useState(() => diff(target));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const units = [
    { label: "Days", value: t.days },
    { label: "Hours", value: t.hours },
    { label: "Minutes", value: t.minutes },
    { label: "Seconds", value: t.seconds },
  ];

  return (
    <div className="flex items-stretch justify-center gap-2 sm:gap-3">
      {units.map((u, i) => (
        <Fragment key={u.label}>
          <div className="glass relative flex min-w-[72px] flex-col items-center justify-center rounded-2xl px-3 py-4 sm:min-w-[96px] sm:px-6 sm:py-5">
            <span className="font-display text-3xl font-bold tabular-nums text-gradient sm:text-5xl">
              {mounted ? String(u.value).padStart(2, "0") : "--"}
            </span>
            <span className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-slate-400 sm:text-xs">{u.label}</span>
          </div>
          {i < units.length - 1 && (
            <span className="self-center font-display text-2xl font-bold text-white/15 sm:text-4xl">:</span>
          )}
        </Fragment>
      ))}
    </div>
  );
}
