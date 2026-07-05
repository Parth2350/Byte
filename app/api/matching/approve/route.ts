import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { notify } from "@/lib/notifications";
import { sendTeamMatchRequestEmail, sendTeamRejectedEmail } from "@/lib/email";
import { audit } from "@/lib/audit";

/**
 * POST /api/matching/approve  (admin only)
 * body: { teamId, decision: "approve" | "reject" }
 *
 * approve → team enters PENDING_CONFIRMATION, invitations created, members notified.
 * reject  → suggestion dissolved, members returned to the WAITING pool.
 */
export async function POST(req: Request) {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { teamId, decision } = await req.json();
  if (!teamId || !["approve", "reject"].includes(decision)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { members: true, request: true },
  });
  if (!team) return NextResponse.json({ error: "Team not found" }, { status: 404 });

  const meta = (team.request?.candidateMeta as { id: string; score: number }[] | null) ?? [];
  const scoreFor = (uid: string) => meta.find((m) => m.id === uid)?.score ?? team.compatibilityScore;

  if (decision === "approve") {
    await prisma.$transaction([
      prisma.team.update({ where: { id: team.id }, data: { status: "PENDING_CONFIRMATION" } }),
      prisma.teamRequest.update({
        where: { teamId: team.id },
        data: { status: "APPROVED", reviewedById: admin.id, reviewedAt: new Date() },
      }),
      prisma.user.updateMany({
        where: { id: { in: team.members.map((m) => m.id) } },
        data: { participantStatus: "PENDING_CONFIRMATION" },
      }),
    ]);

    // one invitation per member
    for (const m of team.members) {
      await prisma.teamInvitation.upsert({
        where: { teamId_userId: { teamId: team.id, userId: m.id } },
        update: { response: "PENDING", score: scoreFor(m.id) },
        create: { teamId: team.id, userId: m.id, response: "PENDING", score: scoreFor(m.id) },
      });
      await notify({
        userId: m.id,
        type: "TEAM_MATCH",
        title: "🤝 Team match — your action is needed",
        message: `You've been matched into ${team.name} (${team.compatibilityScore}% compatibility). Accept or reject to confirm.`,
        link: "/dashboard?tab=team",
      });
      if (m.email) await sendTeamMatchRequestEmail(m.email, m.name, team.name, Math.round(team.compatibilityScore));
    }

    await audit({ actorId: admin.id, action: "APPROVE_SUGGESTION", entity: "Team", entityId: team.id });
    return NextResponse.json({ ok: true, status: "PENDING_CONFIRMATION" });
  }

  // ── reject: dissolve suggestion, return members to pool ──
  await prisma.$transaction([
    prisma.teamRequest.update({ where: { teamId: team.id }, data: { status: "REJECTED", reviewedById: admin.id, reviewedAt: new Date() } }),
    prisma.user.updateMany({
      where: { id: { in: team.members.map((m) => m.id) } },
      data: { teamId: null, participantStatus: "WAITING" },
    }),
    prisma.team.update({ where: { id: team.id }, data: { status: "REJECTED" } }),
  ]);

  for (const m of team.members) {
    await notify({
      userId: m.id,
      type: "TEAM_REJECTED",
      title: "↩️ Back to the matching pool",
      message: "An admin dissolved your suggested team. You'll be re-matched soon.",
      link: "/dashboard?tab=team",
    });
    if (m.email) await sendTeamRejectedEmail(m.email, m.name);
  }

  await audit({ actorId: admin.id, action: "REJECT_SUGGESTION", entity: "Team", entityId: team.id });
  return NextResponse.json({ ok: true, status: "REJECTED" });
}
