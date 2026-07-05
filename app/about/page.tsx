import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Timeline } from "@/components/landing/Timeline";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Target, Eye, Scale, BadgeCheck, Gavel, ArrowLeft } from "lucide-react";
import { EVENT } from "@/lib/event-config";

export const metadata: Metadata = { title: "About" };

const rules = [
  "Teams of exactly 3 members — formed solo, as a duo, or matched by our engine.",
  "All code must be written during the hackathon; open-source libraries are allowed.",
  "Projects must be submitted before the deadline with a public GitHub repo.",
  "Respectful conduct is mandatory — harassment of any kind means disqualification.",
  "Judges' decisions are final, but feedback is always provided.",
];

const eligibility = [
  "Currently enrolled college / university students with a valid ID.",
  "All branches and years welcome — beginners are encouraged!",
  "Individuals, duos and full teams can all register.",
];

const judging = [
  { c: "Innovation", w: "Originality & creativity of the idea" },
  { c: "Technical Complexity", w: "Engineering depth & execution" },
  { c: "UI / UX", w: "Design quality & usability" },
  { c: "Scalability", w: "Can it grow into a real product?" },
  { c: "Impact", w: "Real-world value & relevance" },
  { c: "Presentation", w: "Clarity of the demo & pitch" },
];

const organizers = ["Aarohi M", "Jai R", "Sahil K", "Priya N"];
const mentors = ["Sana Qureshi", "Rohan Kapoor", "Dr. Meera Iyer", "Vivek Anand"];
const pastWinners = [
  { team: "ByteForce", project: "CarbonTrace", year: "2025" },
  { team: "NullPointer", project: "MediQueue", year: "2025" },
  { team: "StackOverflowers", project: "EduMesh", year: "2024" },
];

export default function AboutPage() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />

      <section className="section pt-32">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-neon-cyan">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
        <SectionHeading eyebrow="About BYTE" title="Everything about the hackathon" subtitle={`${EVENT.tagline} — organized by ${EVENT.organizer}.`} />

        {/* mission / vision */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="glass rounded-2xl p-7">
            <Target className="mb-3 h-8 w-8 text-neon-cyan" />
            <h3 className="font-display text-xl font-semibold text-white">Mission</h3>
            <p className="mt-2 text-slate-400">To empower student builders to transform bold ideas into working solutions, while learning, collaborating and connecting with industry mentors and recruiters.</p>
          </div>
          <div className="glass rounded-2xl p-7">
            <Eye className="mb-3 h-8 w-8 text-neon-violet" />
            <h3 className="font-display text-xl font-semibold text-white">Vision</h3>
            <p className="mt-2 text-slate-400">A campus culture where every student — regardless of branch or experience — can build, ship and be recognised for innovation that creates real impact.</p>
          </div>
        </div>

        {/* rules + eligibility */}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="glass rounded-2xl p-7">
            <div className="mb-3 flex items-center gap-2"><Scale className="h-6 w-6 text-neon-cyan" /><h3 className="font-display text-xl font-semibold text-white">Rules</h3></div>
            <ul className="space-y-2 text-sm text-slate-400">
              {rules.map((r) => <li key={r} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-violet" />{r}</li>)}
            </ul>
          </div>
          <div className="glass rounded-2xl p-7">
            <div className="mb-3 flex items-center gap-2"><BadgeCheck className="h-6 w-6 text-neon-violet" /><h3 className="font-display text-xl font-semibold text-white">Eligibility</h3></div>
            <ul className="space-y-2 text-sm text-slate-400">
              {eligibility.map((r) => <li key={r} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-cyan" />{r}</li>)}
            </ul>
          </div>
        </div>

        {/* judging criteria */}
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-2"><Gavel className="h-6 w-6 text-neon-cyan" /><h3 className="font-display text-2xl font-semibold text-white">Judging Criteria</h3></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {judging.map((j) => (
              <div key={j.c} className="glass rounded-xl p-5">
                <div className="font-semibold text-white">{j.c}</div>
                <div className="text-sm text-slate-400">{j.w}</div>
              </div>
            ))}
          </div>
        </div>

        {/* code of conduct */}
        <div className="glass mt-10 rounded-2xl p-7">
          <div className="mb-3 flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-emerald-400" /><h3 className="font-display text-xl font-semibold text-white">Code of Conduct</h3></div>
          <p className="text-slate-400">BYTE is a harassment-free space for everyone. We do not tolerate discrimination, harassment, or disrespect of any kind. Be inclusive, collaborate generously, give credit, and help others learn. Violations may result in removal from the event. By participating you agree to uphold these values.</p>
        </div>
      </section>

      {/* timeline reused */}
      <Timeline />

      {/* organizers + mentors */}
      <section className="section pt-0">
        <SectionHeading eyebrow="The People" title="Organizers & Mentors" />
        <div className="grid gap-10 md:grid-cols-2">
          {[{ title: "Organizers", people: organizers }, { title: "Mentors", people: mentors }].map((g) => (
            <div key={g.title}>
              <h3 className="mb-4 text-center font-display text-lg font-semibold text-white">{g.title}</h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                {g.people.map((p) => (
                  <div key={p} className="glass glass-hover flex flex-col items-center rounded-2xl p-4">
                    <Image src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p)}&background=0a1812&color=00e676&bold=true`} alt={p} width={56} height={56} className="mb-2 rounded-full ring-2 ring-neon-violet/40" unoptimized />
                    <span className="text-center text-sm text-slate-200">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* past winners */}
      <section className="section pt-0">
        <SectionHeading eyebrow="Hall of Fame" title="Past Winners" />
        <div className="grid gap-4 md:grid-cols-3">
          {pastWinners.map((w) => (
            <div key={w.team} className="glass rounded-2xl p-6 text-center">
              <div className="font-display text-lg font-bold text-gradient">{w.team}</div>
              <div className="mt-1 text-slate-300">{w.project}</div>
              <div className="mt-2 text-xs uppercase tracking-wider text-slate-500">Winner · {w.year}</div>
            </div>
          ))}
        </div>
      </section>

      {/* gallery */}
      <section className="section pt-0">
        <SectionHeading eyebrow="Memories" title="Gallery" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="group relative aspect-video overflow-hidden rounded-2xl">
              <Image src={`https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&q=60&sig=${n}`} alt={`Gallery ${n}`} fill className="object-cover transition-transform duration-500 group-hover:scale-110" unoptimized />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/register"><Button size="lg">Join BYTE {EVENT.edition}</Button></Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
