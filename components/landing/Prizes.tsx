"use client";

import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { Crown, Medal, Award, Check } from "lucide-react";
import { PRIZES, SPECIAL_AWARDS } from "@/lib/event-config";
import { SectionHeading } from "./SectionHeading";

const rankIcon = [Crown, Medal, Award];

export function Prizes() {
  return (
    <section id="prizes" className="section">
      <SectionHeading eyebrow="Rewards" title="₹1,00,000 Prize Pool" subtitle="Cash, ByteCoins, internships and glory for the best builders." />

      <div className="grid grid-cols-2 gap-4 lg:auto-rows-[150px] lg:grid-cols-4">
        {PRIZES.map((p, i) => {
          const Icon = rankIcon[i] ?? Crown;
          const featured = p.highlight;
          return (
            <motion.div
              key={p.rank}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`bento flex flex-col justify-between ${featured ? "col-span-2 p-8 lg:row-span-2 ring-accent" : "col-span-2"}`}
            >
              <div className="flex items-center justify-between">
                <div className={`flex items-center justify-center rounded-xl ${featured ? "h-12 w-12 bg-neon-violet text-[#04130d]" : "h-10 w-10 bg-white/5 text-neon-cyan"}`}>
                  <Icon className={featured ? "h-6 w-6" : "h-5 w-5"} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-neon-cyan">{p.rank} Place</span>
              </div>
              <div>
                <div className={`font-display font-extrabold text-white ${featured ? "text-4xl" : "text-2xl"}`}>{p.amount}</div>
                <div className="text-sm text-slate-400">{p.title}</div>
                <ul className={`mt-3 space-y-1.5 text-sm text-slate-300 ${featured ? "" : "hidden sm:block"}`}>
                  {p.perks.slice(0, featured ? 4 : 2).map((perk) => (
                    <li key={perk} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" />{perk}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          );
        })}
      </div>

      <h3 className="mb-5 mt-12 font-display text-xl font-semibold text-white">Special Awards</h3>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SPECIAL_AWARDS.map((a, i) => {
          const Icon = (Icons as Record<string, Icons.LucideIcon>)[a.icon] ?? Icons.Star;
          return (
            <motion.div key={a.title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="bento glass-hover">
              <Icon className="mb-3 h-6 w-6 text-neon-purple" />
              <div className="font-semibold text-white">{a.title}</div>
              <div className="text-xs text-slate-400">{a.desc}</div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
