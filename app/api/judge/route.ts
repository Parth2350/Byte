import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, JUDGE_ROLES } from "@/lib/rbac";
import { scoreSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";

export const CRITERIA = [
  { key: "innovation", label: "Innovation" },
  { key: "technical", label: "Technical Complexity" },
  { key: "uiux", label: "UI / UX" },
  { key: "scalability", label: "Scalability" },
  { key: "impact", label: "Impact" },
  { key: "presentation", label: "Presentation" },
] as const;

/** GET — projects this judge can evaluate + their existing scores. */
export async function GET() {
  const judge = await requireRole(JUDGE_ROLES);
  if (!judge) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const profile = await prisma.judge.findUnique({
    where: { userId: judge.id },
    include: { projects: { select: { id: true } } },
  });

  const assignedIds = profile?.projects.map((p) => p.id) ?? [];
  const projects = await prisma.project.findMany({
    where:
      assignedIds.length > 0
        ? { id: { in: assignedIds } }
        : { status: { in: ["SUBMITTED", "UNDER_REVIEW", "QUALIFIED", "WINNER"] } },
    include: {
      team: { include: { members: { select: { id: true, name: true } } } },
      scores: { where: { judgeId: judge.id } },
    },
    orderBy: { submittedAt: "desc" },
  });

  return NextResponse.json({ projects, criteria: CRITERIA });
}

/** POST — submit or update a judge's score for a project. */
export async function POST(req: Request) {
  const judge = await requireRole(JUDGE_ROLES);
  if (!judge) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = scoreSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;
  const total = ((d.innovation + d.technical + d.uiux + d.scalability + d.impact + d.presentation) / 60) * 100;

  const score = await prisma.score.upsert({
    where: { projectId_judgeId: { projectId: d.projectId, judgeId: judge.id } },
    update: { ...d, feedback: d.feedback || undefined, total },
    create: { ...d, feedback: d.feedback || undefined, total, judgeId: judge.id },
  });

  await prisma.project.update({
    where: { id: d.projectId },
    data: { status: "UNDER_REVIEW" },
  }).catch(() => {});

  await audit({ actorId: judge.id, action: "SCORE_PROJECT", entity: "Project", entityId: d.projectId, meta: { total } });
  return NextResponse.json({ ok: true, total: Math.round(total), score });
}
