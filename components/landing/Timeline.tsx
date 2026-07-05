"use client";

import { motion } from "framer-motion";
import { TIMELINE } from "@/lib/event-config";
import { SectionHeading } from "./SectionHeading";

export function Timeline() {
  return (
    <section id="timeline" className="section">
      <SectionHeading eyebrow="The Journey" title="Event Timeline" subtitle="Six days from sign-up to the winners' stage." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TIMELINE.map((item, i) => (
          <motion.div
            key={item.day}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="bento glass-hover"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-3xl font-bold text-white/15">{String(i + 1).padStart(2, "0")}</span>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-neon-cyan">{item.date}</span>
            </div>
            <div className="eyebrow mb-1">{item.day}</div>
            <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-400">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
