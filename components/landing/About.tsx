"use client";

import { motion } from "framer-motion";
import { Rocket, Target, Lightbulb, Gift, Code2, Users } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

export function About() {
  return (
    <section id="about" className="section">
      <SectionHeading eyebrow="About the Hackathon" title="Build. Learn. Win." subtitle="BYTE is more than a competition — it's a launchpad for the next generation of builders." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[150px] lg:grid-cols-4">
        {/* featured overview */}
        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bento col-span-2 flex flex-col justify-between p-8 lg:row-span-2 ring-accent">
          <Rocket className="h-7 w-7 text-neon-cyan" />
          <div>
            <h3 className="font-display text-2xl font-bold text-white">Event Overview</h3>
            <p className="mt-2 text-slate-400">A 36-hour flagship hackathon where students across branches team up to design, build and pitch real products to industry judges. Smart matching builds your team; mentors help you ship.</p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[{ i: Code2, s: "7", l: "Domains" }, { i: Users, s: "3", l: "Per team" }, { i: Rocket, s: "36h", l: "To build" }].map((x, i) => (
                <div key={i} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                  <x.i className="mb-1 h-4 w-4 text-neon-blue" />
                  <div className="font-display text-lg font-bold text-white">{x.s}</div>
                  <div className="text-[11px] text-slate-400">{x.l}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.05 }} className="bento col-span-2 glass-hover flex flex-col justify-center">
          <Target className="mb-2 h-6 w-6 text-neon-cyan" />
          <h3 className="font-display text-lg font-semibold text-white">Our Mission</h3>
          <p className="mt-1 text-sm text-slate-400">Empower student builders to turn ideas into working solutions, learn by shipping, and connect with mentors and recruiters.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bento col-span-1 glass-hover flex flex-col justify-center">
          <Lightbulb className="mb-2 h-6 w-6 text-neon-blue" />
          <h3 className="font-display text-base font-semibold text-white">Objectives</h3>
          <p className="mt-1 text-xs text-slate-400">Foster innovation & fair, skill-based team matching.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="bento col-span-1 glass-hover flex flex-col justify-center">
          <Gift className="mb-2 h-6 w-6 text-neon-purple" />
          <h3 className="font-display text-base font-semibold text-white">Benefits</h3>
          <p className="mt-1 text-xs text-slate-400">Prizes, internships, certificates & ByteCoins.</p>
        </motion.div>
      </div>
    </section>
  );
}
