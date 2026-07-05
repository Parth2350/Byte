"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Send, Instagram, Twitter, Github } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { useUI } from "@/lib/store";
import { EVENT } from "@/lib/event-config";

export function Contact() {
  const pushToast = useUI((s) => s.pushToast);
  const [sending, setSending] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setSending(true);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), message: fd.get("message") }),
    });
    setSending(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      pushToast(j.error ?? "Couldn't send — please try again.", "error");
      return;
    }
    form.reset();
    pushToast("Message sent! We'll get back to you soon.", "success");
  };

  return (
    <section id="contact" className="section">
      <SectionHeading eyebrow="Get in Touch" title="Contact Us" subtitle="Questions, sponsorships, or collaborations — we'd love to hear from you." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="grid gap-4">
          <div className="bento flex items-start gap-4">
            <Mail className="h-5 w-5 text-neon-cyan" />
            <div>
              <div className="text-sm font-semibold text-white">Email</div>
              <a href={`mailto:${EVENT.contactEmail}`} className="text-sm text-slate-400 hover:text-neon-cyan">{EVENT.contactEmail}</a>
            </div>
          </div>
          <div className="bento flex items-start gap-4">
            <MapPin className="h-5 w-5 text-neon-blue" />
            <div>
              <div className="text-sm font-semibold text-white">Venue</div>
              <div className="text-sm text-slate-400">{EVENT.venue}</div>
            </div>
          </div>
          <div className="bento">
            <div className="mb-3 text-sm font-semibold text-white">Follow {EVENT.organizer}</div>
            <div className="flex gap-2">
              {[{ icon: Instagram, href: EVENT.socials.instagram }, { icon: Twitter, href: EVENT.socials.twitter }, { icon: Github, href: EVENT.socials.github }].map((s, i) => (
                <a key={i} href={s.href} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.02] text-slate-300 transition-colors hover:border-neon-cyan/50 hover:text-neon-cyan">
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.form onSubmit={onSubmit} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bento space-y-4 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="c-name">Name</Label><Input id="c-name" name="name" required placeholder="Your name" /></div>
            <div><Label htmlFor="c-email">Email</Label><Input id="c-email" name="email" type="email" required placeholder="you@college.edu" /></div>
          </div>
          <div><Label htmlFor="c-msg">Message</Label><Textarea id="c-msg" name="message" required placeholder="How can we help?" className="min-h-[140px]" /></div>
          <Button type="submit" disabled={sending}>{sending ? "Sending..." : (<>Send Message <Send className="h-4 w-4" /></>)}</Button>
        </motion.form>
      </div>
    </section>
  );
}
