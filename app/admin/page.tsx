"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Users2, Wand2, ShieldCheck, Loader2, CheckCircle2, XCircle, Clock, Sparkles,
} from "lucide-react";
import { Shell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUI } from "@/lib/store";
import { cn, classFor, initials, gradientFromString } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Analytics", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "matching", label: "Team Matching", icon: <Wand2 className="h-4 w-4" /> },
  { id: "teams", label: "Teams", icon: <Users2 className="h-4 w-4" /> },
];

export default function AdminPage() {
  const pushToast = useUI((s) => s.pushToast);
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const d = await fetch("/api/admin/overview").then((r) => r.json());
    setData(d.stats ? d : null);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function generate() {
    setBusy(true);
    const res = await fetch("/api/matching/generate", { method: "POST" });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) return pushToast(json.error ?? "Failed", "error");
    pushToast(`Generated ${json.generated} team suggestion(s) from ${json.waitingCount} waiting participants 🤖`, "success");
    setTab("matching");
    load();
  }

  async function review(teamId: string, decision: "approve" | "reject") {
    setBusy(true);
    const res = await fetch("/api/matching/approve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teamId, decision }) });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) return pushToast(json.error ?? "Failed", "error");
    pushToast(decision === "approve" ? "Approved — members notified to confirm ✅" : "Suggestion rejected, members re-pooled", decision === "approve" ? "success" : "info");
    load();
  }

  if (!data) return <Shell><div className="flex h-[60vh] items-center justify-center text-slate-400"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading admin console...</div></Shell>;

  const s = data.stats;
  const suggested = data.teams.filter((t: any) => t.status === "SUGGESTED");
  const pending = data.teams.filter((t: any) => t.status === "PENDING_CONFIRMATION");
  const approved = data.teams.filter((t: any) => t.status === "APPROVED");

  const statCards = [
    { label: "Total Participants", value: s.totalUsers, icon: Users2 },
    { label: "Individuals", value: s.individuals, icon: Users2 },
    { label: "Duos", value: s.duos, icon: Users2 },
    { label: "Full Teams", value: s.fullTeams, icon: Users2 },
    { label: "Waiting Pool", value: s.waiting, icon: Clock },
    { label: "Suggested", value: s.suggestedTeams, icon: Sparkles },
    { label: "Approved Teams", value: s.approvedTeams, icon: ShieldCheck },
    { label: "Submissions", value: s.submissions, icon: CheckCircle2 },
  ];

  return (
    <Shell active={tab} tabs={TABS} onTab={setTab}>
      {tab === "overview" && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-bold text-white">Admin Analytics</h1>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((c, i) => (
              <motion.div key={c.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass rounded-2xl p-5">
                <c.icon className="mb-2 h-5 w-5 text-neon-cyan" />
                <div className="font-display text-3xl font-extrabold text-white">{c.value}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">{c.label}</div>
              </motion.div>
            ))}
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">Run the Matching Engine</h3>
                <p className="text-sm text-slate-400">Auto-generate team suggestions from {s.waiting} waiting participants.</p>
              </div>
              <Button onClick={generate} disabled={busy || s.waiting < 3}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Auto-Generate Teams</Button>
            </div>
          </div>
        </div>
      )}

      {tab === "matching" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-bold text-white">Team Matching</h1>
            <Button onClick={generate} disabled={busy || s.waiting < 3} size="sm">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Generate</Button>
          </div>

          {/* waiting pool */}
          <div className="glass rounded-2xl p-6">
            <h3 className="mb-3 font-display font-semibold text-white">Waiting Pool <span className="text-slate-500">({data.waitingPool.length})</span></h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="text-xs uppercase text-slate-500"><th className="py-2">Name</th><th>College</th><th>Domain</th><th>Exp.</th><th>Type</th><th>Skills</th></tr></thead>
                <tbody>
                  {data.waitingPool.map((p: any) => (
                    <tr key={p.id} className="border-t border-white/5">
                      <td className="py-2 font-medium text-slate-100">{p.name}</td>
                      <td className="text-slate-400">{p.college}</td>
                      <td className="text-slate-400">{p.domain ?? "—"}</td>
                      <td className="text-slate-400">{p.experience}</td>
                      <td><Badge className="border-white/10 text-slate-300">{p.registrationType}</Badge></td>
                      <td className="text-slate-400">{(p.skills ?? []).slice(0, 3).join(", ")}</td>
                    </tr>
                  ))}
                  {data.waitingPool.length === 0 && <tr><td colSpan={6} className="py-4 text-center text-slate-500">Pool is empty — everyone&apos;s matched! 🎉</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* suggestions awaiting review */}
          <div>
            <h3 className="mb-3 font-display font-semibold text-white">Suggested Teams — awaiting your approval</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {suggested.map((t: any) => <TeamCard key={t.id} t={t} onReview={review} busy={busy} review />)}
              {suggested.length === 0 && <p className="text-sm text-slate-500">No pending suggestions. Hit “Generate”.</p>}
            </div>
          </div>

          {/* pending member confirmation */}
          {pending.length > 0 && (
            <div>
              <h3 className="mb-3 font-display font-semibold text-white">Awaiting Member Confirmation</h3>
              <div className="grid gap-4 lg:grid-cols-2">
                {pending.map((t: any) => <TeamCard key={t.id} t={t} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "teams" && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-bold text-white">Approved Teams <span className="text-slate-500">({approved.length})</span></h1>
          <div className="grid gap-4 lg:grid-cols-2">
            {approved.map((t: any) => <TeamCard key={t.id} t={t} />)}
            {approved.length === 0 && <p className="text-sm text-slate-500">No approved teams yet.</p>}
          </div>
        </div>
      )}
    </Shell>
  );
}

function TeamCard({ t, onReview, busy, review }: { t: any; onReview?: (id: string, d: "approve" | "reject") => void; busy?: boolean; review?: boolean }) {
  const meta: any[] = t.request?.candidateMeta ?? [];
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="font-display font-semibold text-white">{t.name}</div>
        <div className="flex items-center gap-2">
          <Badge className={cn("border", classFor(t.status))}>{t.status.replace("_", " ")}</Badge>
          <span className="font-display text-xl font-bold text-gradient">{Math.round(t.compatibilityScore)}%</span>
        </div>
      </div>
      <div className="space-y-2">
        {t.members.map((m: any) => {
          const score = meta.find((x) => x.id === m.id)?.score ?? t.compatibilityScore;
          const inv = (t.invitations ?? []).find((i: any) => i.userId === m.id);
          return (
            <div key={m.id} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: gradientFromString(m.name) }}>{initials(m.name)}</div>
                <span className="text-sm text-slate-200">{m.name}{m.id === t.leaderId && <span className="ml-1 text-amber-300">★</span>}</span>
              </div>
              <div className="flex items-center gap-2">
                {inv && <span className={cn("text-[10px] uppercase", inv.response === "ACCEPTED" ? "text-emerald-400" : inv.response === "REJECTED" ? "text-rose-400" : "text-slate-500")}>{inv.response}</span>}
                <span className="text-sm font-bold text-neon-cyan">{Math.round(score)}%</span>
              </div>
            </div>
          );
        })}
      </div>
      {review && onReview && (
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="success" disabled={busy} onClick={() => onReview(t.id, "approve")}><CheckCircle2 className="h-4 w-4" /> Approve</Button>
          <Button size="sm" variant="danger" disabled={busy} onClick={() => onReview(t.id, "reject")}><XCircle className="h-4 w-4" /> Reject</Button>
        </div>
      )}
    </div>
  );
}
