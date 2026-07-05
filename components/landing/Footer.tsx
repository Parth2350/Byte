import Link from "next/link";
import { Zap } from "lucide-react";
import { EVENT, NAV_LINKS } from "@/lib/event-config";

export function Footer() {
  return (
    <footer className="relative mt-8 border-t border-white/[0.08]">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon-violet text-[#04130d]"><Zap className="h-4 w-4" /></span>
            <span className="font-display text-lg font-bold tracking-tight text-white">BYTE</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm text-slate-400">
            {EVENT.tagline}. The flagship innovation hackathon by {EVENT.organizer}. Build solutions that matter, earn ByteCoins, and launch your tech career.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">Explore</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            {NAV_LINKS.map((l) => (<li key={l.href}><Link href={l.href} className="hover:text-neon-cyan">{l.label}</Link></li>))}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">Get Started</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/register" className="hover:text-neon-cyan">Register</Link></li>
            <li><Link href="/login" className="hover:text-neon-cyan">Login</Link></li>
            <li><Link href="/dashboard" className="hover:text-neon-cyan">Dashboard</Link></li>
            <li><a href={`mailto:${EVENT.contactEmail}`} className="hover:text-neon-cyan">Contact</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.08] py-6">
        <p className="text-center text-xs text-slate-500">© {new Date().getFullYear()} {EVENT.name} · {EVENT.organizer}. Crafted for student builders.</p>
      </div>
    </footer>
  );
}
