"use client";

import { useEffect, useState, useCallback } from "react";
import { Gavel, Loader2, Github, ExternalLink, Star } from "lucide-react";
import { Shell } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useUI } from "@/lib/store";
import { cn, classFor } from "@/lib/utils";

const CRITERIA = [
  { key: "innovation", label: "Innovation" },
  { key: "technical", label: "Technical Complexity" },
  { key: "uiux", label: "UI / UX" },
  { key: "scalability", label: "Scalability" },
  { key: "impact", label: "Impact" },
  { key: "presentation", label: "Presentation" },
];

export default function JudgePage() {
  const pushToast = useUI((s) => s.pushToast);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const d = await fetch("/api/judge").then((r) => r.json());
    setProjects(d.projects ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loading) return <Shell><div className="flex h-[60vh] items-center justify-center text-slate-400"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading projects...</div></Shell>;

  return (
    <Shell>
      <div className="mb-6 flex items-center gap-2">
        <Gavel className="h-6 w-6 text-neon-cyan" />
        <h1 className="font-display text-2xl font-bold text-white">Evaluation Dashboard</h1>
        <Badge className="ml-2 border-white/10 text-slate-300">{projects.length} projects</Badge>
      </div>

      {projects.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-slate-400">No submitted projects to evaluate yet.</div>
      ) : (
        <div className="space-y-5">
          {projects.map((p) => <JudgeCard key={p.id} project={p} onSaved={load} pushToast={pushToast} />)}
        </div>
      )}
    </Shell>
  );
}

function JudgeCard({ project, onSaved, pushToast }: { project: any; onSaved: () => void; pushToast: (m: string, t?: any) => void }) {
  const existing = project.scores?.[0];
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    CRITERIA.forEach((c) => (init[c.key] = existing?.[c.key] ?? 5));
    return init;
  });
  const [feedback, setFeedback] = useState(existing?.feedback ?? "");
  const [saving, setSaving] = useState(false);

  const total = Math.round((Object.values(scores).reduce((a, b) => a + b, 0) / 60) * 100);

  async function submit() {
    setSaving(true);
    const res = await fetch("/api/judge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: project.id, ...scores, feedback }) });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) return pushToast(json.error ?? "Failed", "error");
    pushToast(`Scored ${project.name}: ${json.total}/100 ✅`, "success");
    onSaved();
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-xl font-bold text-white">{project.name}</h3>
            <Badge className={cn("border", classFor(project.status))}>{project.status.replace("_", " ")}</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{project.description}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
            <span>Team: {project.team?.name}</span>
            {(project.techStack ?? []).map((t: string) => <span key={t} className="rounded bg-white/5 px-2 py-0.5">{t}</span>)}
          </div>
          <div className="mt-2 flex gap-3 text-sm">
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-neon-cyan hover:underline"><Github className="h-4 w-4" /> Code</a>}
            {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-neon-cyan hover:underline"><ExternalLink className="h-4 w-4" /> Demo</a>}
          </div>
        </div>
        <div className="text-center">
          <div className="font-display text-4xl font-extrabold text-gradient">{total}</div>
          <div className="text-xs text-slate-400">/ 100</div>
          {existing && <div className="mt-1 text-[10px] uppercase text-emerald-400">Scored</div>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CRITERIA.map((c) => (
          <div key={c.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-slate-300">{c.label}</span>
              <span className="font-bold text-neon-cyan">{scores[c.key]}/10</span>
            </div>
            <input type="range" min={0} max={10} value={scores[c.key]} onChange={(e) => setScores({ ...scores, [c.key]: Number(e.target.value) })} className="w-full accent-[#10b981]" />
          </div>
        ))}
      </div>

      <div className="mt-4">
        <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Feedback & comments for the team..." />
      </div>
      <div className="mt-4 flex justify-end">
        <Button onClick={submit} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />} {existing ? "Update Score" : "Submit Score"}</Button>
      </div>
    </div>
  );
}
