"use client";

import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { STATS } from "@/lib/event-config";

export function Stats() {
  return (
    <section className="relative z-10 mx-auto -mt-16 max-w-6xl px-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((s, i) => {
          const Icon = (Icons as Record<string, Icons.LucideIcon>)[s.icon] ?? Icons.Star;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass glass-hover group relative overflow-hidden rounded-2xl p-6 text-center"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet/20 to-neon-cyan/20 ring-1 ring-white/10">
                <Icon className="h-6 w-6 text-neon-cyan" />
              </div>
              <div className="font-display text-2xl font-extrabold text-white sm:text-3xl">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-slate-400 sm:text-sm">{s.label}</div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
