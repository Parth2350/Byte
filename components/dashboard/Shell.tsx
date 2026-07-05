"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Zap, Coins, LogOut, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function Shell({
  active,
  tabs,
  onTab,
  children,
}: {
  active?: string;
  tabs?: { id: string; label: string; icon?: React.ReactNode }[];
  onTab?: (id: string) => void;
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role ?? "PARTICIPANT";
  const coins = (session?.user as { byteCoins?: number })?.byteCoins ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon-violet text-[#04130d]"><Zap className="h-4 w-4" /></span>
              <span className="font-display text-lg font-bold tracking-tight text-white">BYTE</span>
            </Link>
            <Badge className="hidden border-white/10 bg-white/[0.03] text-neon-cyan sm:inline-flex">{role}</Badge>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm font-bold text-emerald-300">
              <Coins className="h-4 w-4" /> {coins.toLocaleString()}
            </span>
            <Link href="/" className="hidden text-slate-400 hover:text-neon-cyan sm:block" title="Home"><Home className="h-5 w-5" /></Link>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-rose-400">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {tabs && (
          <div className="mx-auto max-w-7xl overflow-x-auto px-5">
            <div className="flex gap-1 pb-px">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onTab?.(t.id)}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                    active === t.id ? "border-neon-cyan text-neon-cyan" : "border-transparent text-slate-400 hover:text-slate-200"
                  )}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">{children}</main>
    </div>
  );
}
