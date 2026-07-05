"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";
import { SPONSORS } from "@/lib/event-config";
import { Button } from "@/components/ui/button";

const TIER_ORDER = ["Title", "Platinum", "Gold", "Silver", "Community"];

export function Sponsors() {
  const grouped = TIER_ORDER.map((tier) => ({ tier, items: SPONSORS.filter((s) => s.tier === tier) })).filter((g) => g.items.length > 0);

  return (
    <section id="sponsors" className="section">
      <SectionHeading eyebrow="Powered By" title="Our Sponsors" subtitle="BYTE is made possible by partners who believe in student innovation." />

      <div className="space-y-8">
        {grouped.map((g) => (
          <div key={g.tier}>
            <div className="mb-4 flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{g.tier}</span>
              <span className="h-px flex-1 bg-white/[0.06]" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.items.map((s, i) => (
                <motion.div key={s.name} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="bento glass-hover flex items-center gap-3 !p-4">
                  <Image src={s.logo} alt={s.name} width={40} height={40} className="rounded-lg" unoptimized />
                  <span className="font-display text-sm font-semibold text-slate-100">{s.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Want your brand in front of 1,200+ builders?</h3>
          <p className="text-sm text-slate-400">Join our sponsor lineup for BYTE {/* edition */}2026.</p>
        </div>
        <a href="mailto:hackathon@bytebraniacs.com?subject=Sponsoring BYTE 2026"><Button variant="outline">Become a Sponsor</Button></a>
      </div>
    </section>
  );
}
