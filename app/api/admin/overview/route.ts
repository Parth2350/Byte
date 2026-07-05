import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";

/** Everything the admin dashboard needs in one call. */
export async function GET() {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [
    totalUsers,
    individuals,
    duos,
    fullTeams,
    waiting,
    suggestedTeams,
    pendingTeams,
    approvedTeams,
    submissions,
    waitingPool,
    teams,
  ] = await Promise.all([
    prisma.user.count({ where: { role: { in: ["PARTICIPANT", "TEAM_LEADER"] } } }),
    prisma.user.count({ where: { registrationType: "INDIVIDUAL" } }),
    prisma.registration.count({ where: { type: "DUO" } }),
    prisma.registration.count({ where: { type: "TEAM" } }),
    prisma.user.count({ where: { participantStatus: "WAITING", teamId: null } }),
    prisma.team.count({ where: { status: "SUGGESTED" } }),
    prisma.team.count({ where: { status: "PENDING_CONFIRMATION" } }),
    prisma.team.count({ where: { status: "APPROVED" } }),
    prisma.project.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "QUALIFIED", "WINNER"] } } }),
    prisma.user.findMany({
      where: { participantStatus: "WAITING", teamId: null, role: "PARTICIPANT" },
      select: { id: true, name: true, email: true, college: true, domain: true, experience: true, skills: true, registrationType: true },
      take: 100,
    }),
    prisma.team.findMany({
      where: { status: { in: ["SUGGESTED", "PENDING_CONFIRMATION", "APPROVED"] } },
      include: {
        members: { select: { id: true, name: true, college: true } },
        request: true,
        invitations: { select: { userId: true, response: true, score: true } },
        project: { select: { name: true, status: true } },
      },
      orderBy: { compatibilityScore: "desc" },
    }),
  ]);

  return NextResponse.json({
    stats: { totalUsers, individuals, duos, fullTeams, waiting, suggestedTeams, pendingTeams, approvedTeams, submissions },
    waitingPool,
    teams,
  });
}
