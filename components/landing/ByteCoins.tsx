"use client";

import { motion } from "framer-motion";
import { Coins, Sparkles, Gift, TrendingUp } from "lucide-react";
import { BYTECOIN_RULES } from "@/lib/event-config";
import { SectionHeading } from "./SectionHeading";

export function ByteCoins() {
  return (
    <section id="bytecoins" className="section">
      <SectionHeading eyebrow="Gamified Rewards" title="Earn ByteCoins" subtitle="BYTE's reward currency. Complete tasks, help ByteBraniacs grow, and redeem coins for swag, perks and leaderboard glory." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* coin tile */}
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bento col-span-1 flex flex-col items-center justify-center p-8 lg:col-span-2 ring-accent">
          <div className="animate-float flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 via-emerald-400 to-teal-500 shadow-neon">
            <Coins className="h-14 w-14 text-[#04130d]" />
          </div>
          <div className="mt-6 grid w-full grid-cols-3 gap-2">
            {[{ i: Sparkles, l: "Earn" }, { i: TrendingUp, l: "Climb" }, { i: Gift, l: "Redeem" }].map((x) => (
              <div key={x.l} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-center">
                <x.i className="mx-auto mb-1 h-4 w-4 text-neon-cyan" />
                <div className="text-xs font-medium text-white">{x.l}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* earning rules as bento mini-tiles */}
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 }} className="col-span-1 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-3">
          {BYTECOIN_RULES.map((r, i) => (
            <div key={r.key} className="bento glass-hover flex items-center justify-between !p-4">
              <span className="text-sm text-slate-200">{r.action}</span>
              <span className="ml-3 flex shrink-0 items-center gap-1 rounded-lg bg-emerald-400/10 px-2.5 py-1 text-sm font-bold text-emerald-300">
                <Coins className="h-3.5 w-3.5" />+{r.coins}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
