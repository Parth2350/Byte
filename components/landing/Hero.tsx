"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Trophy, Users, Building2, Lightbulb } from "lucide-react";
import { Countdown } from "./Countdown";
import { Button } from "@/components/ui/button";
import { EVENT } from "@/lib/event-config";

// 3D backdrop is client-only (WebGL) — lazy load, never on the server.
const Backdrop3D = dynamic(() => import("./Backdrop3D"), { ssr: false });

const stats = [
  { icon: Trophy, value: "₹1,00,000", label: "Prize Pool" },
  { icon: Users, value: "1,200+", label: "Participants" },
  { icon: Building2, value: "15+", label: "Sponsors" },
  { icon: Lightbulb, value: "30+", label: "Mentors" },
];

export function Hero() {
  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center overflow-hidden pb-20 pt-28">
      {/* ── 3D backdrop ── */}
      <div className="absolute inset-0 z-0">
        <div className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 opacity-70">
          <Backdrop3D />
        </div>
      </div>
      {/* grid + glow + readability overlays */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-grid mask-fade-bottom opacity-40" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(60%_50%_at_50%_45%,transparent,rgba(12,13,16,0.72))]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-b from-transparent to-background" />

      {/* ── content ── */}
      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="chip mx-auto mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Registrations Open · {EVENT.edition}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="font-display text-5xl font-bold leading-[1.03] tracking-tight text-white sm:text-7xl md:text-8xl"
        >
          Hack The <span className="text-gradient-animated">Future</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-lg text-slate-300 md:text-xl"
        >
          Join the biggest innovation challenge of our college and build solutions that matter.
          Form your dream team, ship in 36 hours, and earn <span className="font-semibold text-neon-cyan">ByteCoins</span>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/register"><Button size="lg" className="group">Register Now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Button></Link>
          <Link href="/about"><Button size="lg" variant="outline">Learn More</Button></Link>
        </motion.div>

        {/* featured countdown */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.44 }}
          className="mt-12"
        >
          <p className="eyebrow mb-4">Hacking begins in</p>
          <Countdown />
        </motion.div>

        {/* stats row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.56 }}
          className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {stats.map((s) => (
            <div key={s.label} className="glass glass-hover rounded-2xl px-4 py-4">
              <s.icon className="mx-auto mb-2 h-5 w-5 text-neon-cyan" />
              <div className="font-display text-xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-400">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
