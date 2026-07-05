import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/rbac";
import { notify } from "@/lib/notifications";
import { sendTeamApprovedEmail, sendTeamRejectedEmail } from "@/lib/email";
import { audit } from "@/lib/audit";

/**
 * POST /api/teams/respond   (authenticated team member)
 * body: { teamId, response: "ACCEPTED" | "REJECTED" }
 *
 * ALL members ACCEPTED  → team becomes APPROVED (official), project created.
 * ANY member REJECTED   → team dissolved, members returned to WAITING pool.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { teamId, response } = await req.json();
  if (!teamId || !["ACCEPTED", "REJECTED"].includes(response)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const invitation = await prisma.teamInvitation.findUnique({
    where: { teamId_userId: { teamId, userId: user.id } },
    include: { team: { include: { members: true, invitations: true } } },
  });
  if (!invitation) return NextResponse.json({ error: "No invitation found" }, { status: 404 });

  const team = invitation.team;
  await prisma.teamInvitation.update({
    where: { id: invitation.id },
    data: { response, respondedAt: new Date() },
  });

  // ── a rejection dissolves the team and re-pools everyone ──
  if (response === "REJECTED") {
    await prisma.$transaction([
      prisma.team.update({ where: { id: team.id }, data: { status: "REJECTED" } }),
      prisma.teamRequest.updateMany({ where: { teamId: team.id }, data: { status: "COMPLETED" } }),
      prisma.user.updateMany({
        where: { id: { in: team.members.map((m) => m.id) } },
        data: { teamId: null, participantStatus: "WAITING" },
      }),
    ]);
    for (const m of team.members) {
      await notify({
        userId: m.id,
        type: "TEAM_REJECTED",
        title: "↩️ Team didn't lock in",
        message: `${m.id === user.id ? "You declined" : "A teammate declined"} ${team.name}. Everyone is back in the matching pool for a fresh suggestion.`,
        link: "/dashboard?tab=team",
      });
      if (m.email) await sendTeamRejectedEmail(m.email, m.name);
    }
    await audit({ actorId: user.id, action: "REJECT_TEAM", entity: "Team", entityId: team.id });
    return NextResponse.json({ ok: true, status: "REJECTED", rematch: true });
  }

  // ── acceptance: official only when ALL members have accepted ──
  const invitations = await prisma.teamInvitation.findMany({ where: { teamId: team.id } });
  const allAccepted =
    invitations.length === team.members.length &&
    invitations.every((i) => (i.userId === user.id ? true : i.response === "ACCEPTED"));

  if (allAccepted) {
    await prisma.$transaction([
      prisma.team.update({ where: { id: team.id }, data: { status: "APPROVED", approvedAt: new Date() } }),
      prisma.teamRequest.updateMany({ where: { teamId: team.id }, data: { status: "COMPLETED" } }),
      prisma.user.updateMany({
        where: { id: { in: team.members.map((m) => m.id) } },
        data: { participantStatus: "TEAMED" },
      }),
      prisma.user.update({ where: { id: team.leaderId }, data: { role: "TEAM_LEADER" } }),
    ]);

    // create the team's draft project if it doesn't exist
    const existingProject = await prisma.project.findUnique({ where: { teamId: team.id } });
    if (!existingProject) {
      await prisma.project.create({
        data: { teamId: team.id, name: `${team.name} Project`, status: "DRAFT", domain: team.domain ?? undefined },
      });
    }

    for (const m of team.members) {
      await notify({
        userId: m.id,
        type: "TEAM_APPROVED",
        title: "✅ Your team is official!",
        message: `${team.name} is locked in. Time to build! ${m.id === team.leaderId ? "As team leader you can start the project submission." : ""}`,
        link: "/dashboard?tab=team",
      });
      if (m.email) await sendTeamApprovedEmail(m.email, m.name, team.name);
    }
    await audit({ actorId: user.id, action: "TEAM_APPROVED", entity: "Team", entityId: team.id });
    return NextResponse.json({ ok: true, status: "APPROVED" });
  }

  return NextResponse.json({ ok: true, status: "PENDING_CONFIRMATION", waitingOnOthers: true });
}
