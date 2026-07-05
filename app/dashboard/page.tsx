"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import {
  LayoutDashboard, Users, Send, Coins, Award, Bell, CheckCircle2, XCircle, Github, ExternalLink, Loader2, Copy, Trophy,
} from "lucide-react";
import { Shell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useUI } from "@/lib/store";
import { cn, classFor, initials, gradientFromString, formatDateTime } from "@/lib/utils";
import { EVENT } from "@/lib/event-config";

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "team", label: "My Team", icon: <Users className="h-4 w-4" /> },
  { id: "submission", label: "Submission", icon: <Send className="h-4 w-4" /> },
  { id: "bytecoins", label: "ByteCoins", icon: <Coins className="h-4 w-4" /> },
  { id: "leaderboard", label: "Leaderboard", icon: <Trophy className="h-4 w-4" /> },
  { id: "certificates", label: "Certificates", icon: <Award className="h-4 w-4" /> },
];

export default function DashboardPage() {
  const pushToast = useUI((s) => s.pushToast);
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [coins, setCoins] = useState<any>(null);
  const [lb, setLb] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [me, bc, board] = await Promise.all([
      fetch("/api/me").then((r) => r.json()),
      fetch("/api/bytecoins").then((r) => r.json()),
      fetch("/api/leaderboard?limit=20").then((r) => r.json()),
    ]);
    setData(me.user ? me : null);
    setCoins(bc);
    setLb(board);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function respond(teamId: string, response: "ACCEPTED" | "REJECTED") {
    setBusy(true);
    const res = await fetch("/api/teams/respond", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teamId, response }) });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) return pushToast(json.error ?? "Failed", "error");
    pushToast(response === "ACCEPTED" ? (json.status === "APPROVED" ? "Team is official! 🚀" : "Accepted — waiting on teammates") : "Team declined — back to pool", response === "REJECTED" ? "info" : "success");
    load();
  }

  async function claim(action: string) {
    const res = await fetch("/api/bytecoins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const json = await res.json();
    if (!res.ok) return pushToast(json.error ?? "Already claimed", "error");
    pushToast(`+ByteCoins! New balance: ${json.balance} 🪙`, "success");
    load();
  }

  if (!data) {
    return <Shell><div className="flex h-[60vh] items-center justify-center text-slate-400"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading your dashboard...</div></Shell>;
  }

  const u = data.user;
  const team = u.team;
  const pendingInvite = (u.invitations ?? []).find((i: any) => i.response === "PENDING");

  return (
    <Shell active={tab} tabs={TABS} onTab={setTab}>
      {tab === "overview" && (
        <div className="space-y-6">
          {/* greeting */}
          <div className="glass flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl font-display text-lg font-bold text-white" style={{ background: gradientFromString(u.name) }}>{initials(u.name)}</div>
              <div>
                <h1 className="font-display text-2xl font-bold text-white">Hey, {u.name.split(" ")[0]} 👋</h1>
                <p className="text-sm text-slate-400">{u.college} · {u.branch} · {u.year}</p>
              </div>
            </div>
            <Badge className={cn("border", classFor(u.participantStatus))}>{u.participantStatus.replace("_", " ")}</Badge>
          </div>

          {/* widgets */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Widget icon={<Coins className="h-5 w-5 text-amber-300" />} label="ByteCoins" value={(coins?.balance ?? u.byteCoins).toLocaleString()} />
            <Widget icon={<Users className="h-5 w-5 text-neon-cyan" />} label="Team" value={team ? team.name : "Unassigned"} />
            <Widget icon={<Send className="h-5 w-5 text-neon-violet" />} label="Submission" value={team?.project?.status ?? "—"} />
            <Widget icon={<Bell className="h-5 w-5 text-rose-300" />} label="Unread" value={String(data.unread ?? 0)} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="glass rounded-2xl p-6 lg:col-span-2">
              <h3 className="mb-3 font-display font-semibold text-white">Notifications</h3>
              <div className="space-y-3">
                {(u.notifications ?? []).slice(0, 6).map((n: any) => (
                  <div key={n.id} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                    <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-slate-600" : "bg-neon-cyan")} />
                    <div>
                      <p className="text-sm font-medium text-slate-100">{n.title}</p>
                      <p className="text-xs text-slate-400">{n.message}</p>
                    </div>
                  </div>
                ))}
                {(u.notifications ?? []).length === 0 && <p className="text-sm text-slate-500">No notifications yet.</p>}
              </div>
            </div>
            <div className="glass rounded-2xl p-6">
              <h3 className="mb-3 font-display font-semibold text-white">Hackathon</h3>
              <div className="space-y-3 text-sm">
                <Row k="Event" v={`${EVENT.name} ${EVENT.edition}`} />
                <Row k="Starts" v={new Date(EVENT.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} />
                <Row k="Venue" v={EVENT.venue.split(",")[0]} />
                <Row k="Domain" v={u.domain ?? "—"} />
                <Row k="Experience" v={u.experience} />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "team" && (
        <div className="space-y-6">
          {pendingInvite && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl border-neon-violet/40 p-6">
              <div className="mb-1 flex items-center gap-2"><Icons.Sparkles className="h-5 w-5 text-neon-cyan" /><h3 className="font-display text-lg font-semibold text-white">You&apos;ve been matched into a team!</h3></div>
              <p className="text-sm text-slate-400">Review your teammates below. Your team becomes official only when <b className="text-slate-200">all three</b> members accept.</p>
              <div className="mt-4 flex gap-3">
                <Button variant="success" disabled={busy} onClick={() => respond(pendingInvite.teamId, "ACCEPTED")}><CheckCircle2 className="h-4 w-4" /> Accept Team</Button>
                <Button variant="danger" disabled={busy} onClick={() => respond(pendingInvite.teamId, "REJECTED")}><XCircle className="h-4 w-4" /> Reject</Button>
              </div>
            </motion.div>
          )}

          {team ? (
            <div className="glass rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{team.name}</h3>
                  <p className="text-sm text-slate-400">{team.members.length} members · {team.domain ?? "Mixed"} </p>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-extrabold text-gradient">{Math.round(team.compatibilityScore)}%</div>
                  <div className="text-xs text-slate-400">Team Score</div>
                </div>
              </div>
              <Badge className={cn("mb-4 border", classFor(team.status))}>{team.status.replace("_", " ")}</Badge>
              <div className="grid gap-3 sm:grid-cols-3">
                {team.members.map((m: any) => {
                  const inv = (team.invitations ?? []).find((i: any) => i.userId === m.id);
                  const score = inv?.score ?? team.compatibilityScore;
                  return (
                    <div key={m.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
                      <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full font-bold text-white" style={{ background: gradientFromString(m.name) }}>{initials(m.name)}</div>
                      <div className="text-sm font-semibold text-white">{m.name}{m.id === team.leaderId && <span className="ml-1 text-xs text-amber-300">★</span>}</div>
                      <div className="text-xs text-slate-400">{m.college}</div>
                      <div className="mt-2 font-display text-lg font-bold text-neon-cyan">{Math.round(score)}%</div>
                      {inv && <div className="text-[10px] uppercase text-slate-500">{inv.response}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : !pendingInvite ? (
            <div className="glass rounded-2xl p-10 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-slate-500" />
              <h3 className="font-display text-lg font-semibold text-white">You&apos;re in the matching pool</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">Our Smart Matching engine is finding teammates with complementary skills. You&apos;ll get notified the moment an admin approves a team suggestion for you.</p>
            </div>
          ) : null}
        </div>
      )}

      {tab === "submission" && <SubmissionTab isLeader={team && team.leaderId === u.id} hasTeam={!!team} />}

      {tab === "bytecoins" && coins && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-2xl p-6 text-center lg:col-span-1">
            <Coins className="mx-auto mb-2 h-10 w-10 text-amber-300" />
            <div className="font-display text-4xl font-extrabold text-white">{coins.balance.toLocaleString()}</div>
            <div className="text-sm text-slate-400">ByteCoins</div>
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="text-xs text-slate-400">Your referral code</div>
              <button onClick={() => { navigator.clipboard.writeText(coins.referralCode); pushToast("Referral code copied!", "success"); }} className="mt-1 flex w-full items-center justify-center gap-2 font-mono text-sm text-neon-cyan">
                {coins.referralCode} <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-4">
            <div className="glass rounded-2xl p-6">
              <h3 className="mb-3 font-display font-semibold text-white">Earn more ByteCoins</h3>
              <div className="space-y-2">
                {coins.rules.map((r: any) => {
                  const claimable = ["SOCIAL_SHARE", "WORKSHOP", "MARKETING_TASK"].includes(r.key);
                  return (
                    <div key={r.key} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-2.5">
                      <span className="text-sm text-slate-200">{r.action}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-amber-300">+{r.coins}</span>
                        {claimable && <Button size="sm" variant="outline" onClick={() => claim(r.key)}>Claim</Button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="glass rounded-2xl p-6">
              <h3 className="mb-3 font-display font-semibold text-white">Recent transactions</h3>
              <div className="space-y-2">
                {coins.transactions.map((t: any) => (
                  <div key={t.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">{t.description ?? t.reason} · {formatDateTime(t.createdAt)}</span>
                    <span className={cn("font-bold", t.amount > 0 ? "text-emerald-400" : "text-rose-400")}>{t.amount > 0 ? "+" : ""}{t.amount}</span>
                  </div>
                ))}
                {coins.transactions.length === 0 && <p className="text-sm text-slate-500">No transactions yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "leaderboard" && (
        <div className="glass rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            <h3 className="font-display text-lg font-semibold text-white">ByteCoins Leaderboard</h3>
          </div>
          <div className="space-y-2">
            {(lb?.leaderboard ?? []).map((row: any) => (
              <div key={row.id} className={cn("flex items-center justify-between rounded-xl border px-4 py-3", row.id === u.id ? "border-neon-violet/40 bg-neon-violet/5" : "border-white/[0.06] bg-white/[0.02]")}>
                <div className="flex items-center gap-3">
                  <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold", row.rank <= 3 ? "bg-amber-400/20 text-amber-300" : "bg-white/5 text-slate-400")}>{row.rank}</span>
                  <div>
                    <div className="text-sm font-medium text-slate-100">{row.name}{row.id === u.id && <span className="ml-2 text-xs text-neon-cyan">you</span>}</div>
                    <div className="text-xs text-slate-500">{row.college ?? "—"}{row.team ? ` · ${row.team}` : ""}</div>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-sm font-bold text-amber-300"><Coins className="h-3.5 w-3.5" />{row.byteCoins.toLocaleString()}</span>
              </div>
            ))}
            {(!lb?.leaderboard || lb.leaderboard.length === 0) && <p className="text-sm text-slate-500">No participants yet.</p>}
          </div>
        </div>
      )}

      {tab === "certificates" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["PARTICIPANT", "WINNER"].map((type) => (
            <div key={type} className="glass rounded-2xl p-6 text-center">
              <Award className="mx-auto mb-3 h-10 w-10 text-neon-cyan" />
              <h3 className="font-display font-semibold text-white">{type === "WINNER" ? "Winner Certificate" : "Participation Certificate"}</h3>
              <p className="mb-4 mt-1 text-xs text-slate-400">{type === "WINNER" ? "Unlocked for winning teams" : "Available to all participants"}</p>
              <a href={`/api/certificate?type=${type}`} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" className="w-full"><Award className="h-4 w-4" /> Download PDF</Button>
              </a>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

function Widget({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass glass-hover rounded-2xl p-5">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">{icon}</div>
      <div className="font-display text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span className="text-slate-400">{k}</span><span className="font-medium text-slate-200">{v}</span></div>;
}

function SubmissionTab({ isLeader, hasTeam }: { isLeader: boolean; hasTeam: boolean }) {
  const pushToast = useUI((s) => s.pushToast);
  const [project, setProject] = useState<any>(null);
  const [form, setForm] = useState<any>({ name: "", description: "", problemStatement: "", techStack: "", githubUrl: "", demoUrl: "", presentationUrl: "", videoUrl: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/submissions").then((r) => r.json()).then((d) => {
      if (d.project) {
        setProject(d.project);
        setForm({ name: d.project.name ?? "", description: d.project.description ?? "", problemStatement: d.project.problemStatement ?? "", techStack: (d.project.techStack ?? []).join(", "), githubUrl: d.project.githubUrl ?? "", demoUrl: d.project.demoUrl ?? "", presentationUrl: d.project.presentationUrl ?? "", videoUrl: d.project.videoUrl ?? "" });
      }
      setLoading(false);
    });
  }, []);

  async function save(submit: boolean) {
    const body = { ...form, techStack: form.techStack.split(",").map((s: string) => s.trim()).filter(Boolean), submit };
    const res = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await res.json();
    if (!res.ok) return pushToast(json.error ?? "Failed", "error");
    setProject(json.project);
    pushToast(submit ? "Project submitted for judging! 🎉" : "Draft saved", "success");
  }

  if (loading) return <div className="glass rounded-2xl p-10 text-center text-slate-400"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>;
  if (!hasTeam) return <div className="glass rounded-2xl p-10 text-center text-slate-400">Join a team first to start a project submission.</div>;

  const STATUSES = ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "QUALIFIED", "WINNER"];
  const curIdx = STATUSES.indexOf(project?.status ?? "DRAFT");

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {STATUSES.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold", i <= curIdx ? classFor(s) : "border-white/10 text-slate-500")}>{s.replace("_", " ")}</span>
              {i < STATUSES.length - 1 && <span className="text-slate-600">→</span>}
            </div>
          ))}
        </div>
        {!isLeader && <p className="text-sm text-amber-300">Only your team leader can edit & submit the project. You have read-only access.</p>}
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Label>Project Name</Label><Input disabled={!isLeader} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="MediMind AI" /></div>
          <div className="sm:col-span-2"><Label>Description</Label><Textarea disabled={!isLeader} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does it do?" /></div>
          <div className="sm:col-span-2"><Label>Problem Statement</Label><Input disabled={!isLeader} value={form.problemStatement} onChange={(e) => setForm({ ...form, problemStatement: e.target.value })} /></div>
          <div className="sm:col-span-2"><Label>Tech Stack (comma separated)</Label><Input disabled={!isLeader} value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} placeholder="Next.js, FastAPI, Postgres" /></div>
          <div><Label>GitHub Link</Label><Input disabled={!isLeader} value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} /></div>
          <div><Label>Demo Link</Label><Input disabled={!isLeader} value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} /></div>
          <div><Label>Presentation (PDF URL)</Label><Input disabled={!isLeader} value={form.presentationUrl} onChange={(e) => setForm({ ...form, presentationUrl: e.target.value })} /></div>
          <div><Label>Video Demo (URL)</Label><Input disabled={!isLeader} value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} /></div>
        </div>
        {isLeader && (
          <div className="mt-5 flex gap-3">
            <Button variant="outline" onClick={() => save(false)}>Save Draft</Button>
            <Button onClick={() => save(true)}><Send className="h-4 w-4" /> Submit Project</Button>
          </div>
        )}
      </div>
    </div>
  );
}
