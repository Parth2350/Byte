import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { suggestTeams, pickLeader, type WaitingUnit, type Participant } from "@/lib/matching";
import { audit } from "@/lib/audit";

/**
 * POST /api/matching/generate  (admin only)
 * Reads the waiting pool, runs the matching engine and persists
 * suggested teams (status SUGGESTED) for admin review.
 */
export async function POST() {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // waiting participants not already placed in a team
  const waiting = await prisma.user.findMany({
    where: { role: "PARTICIPANT", participantStatus: "WAITING", teamId: null },
    include: { registration: true },
  });

  // Build matching units: link duos that registered together, else individuals.
  const byRegistration = new Map<string, typeof waiting>();
  const singles: typeof waiting = [];
  for (const u of waiting) {
    if (u.registration?.type === "DUO" && u.registrationId) {
      const arr = byRegistration.get(u.registrationId) ?? [];
      arr.push(u);
      byRegistration.set(u.registrationId, arr);
    } else {
      singles.push(u);
    }
  }

  const toParticipant = (u: (typeof waiting)[number]): Participant => ({
    id: u.id,
    name: u.name,
    skills: u.skills,
    interests: u.interests,
    domain: u.domain,
    college: u.college,
    experience: u.experience,
    availability: u.availability,
  });

  const units: WaitingUnit[] = [];
  for (const [, members] of byRegistration) {
    if (members.length === 2) units.push({ kind: "DUO", members: members.map(toParticipant) });
    else members.forEach((m) => units.push({ kind: "INDIVIDUAL", members: [toParticipant(m)] }));
  }
  singles.forEach((m) => units.push({ kind: "INDIVIDUAL", members: [toParticipant(m)] }));

  const suggestions = suggestTeams(units);

  // Persist each suggestion as a SUGGESTED team + TeamRequest
  const created = [];
  let n = (await prisma.team.count()) + 1;
  for (const s of suggestions) {
    const leaderId = pickLeader(s.members, s.perMember);
    const domains = s.members.map((m) => m.domain).filter(Boolean) as string[];
    const topDomain = domains.sort(
      (a, b) => domains.filter((d) => d === b).length - domains.filter((d) => d === a).length
    )[0];

    const team = await prisma.team.create({
      data: {
        name: `Team Nexus ${String(n++).padStart(2, "0")}`,
        status: "SUGGESTED",
        compatibilityScore: s.score,
        leaderId,
        domain: (topDomain as never) ?? undefined,
        members: { connect: s.members.map((m) => ({ id: m.id })) },
        request: {
          create: { status: "SUGGESTED", score: s.score, candidateMeta: s.perMember as object },
        },
      },
      include: { members: true, request: true },
    });
    created.push({ teamId: team.id, name: team.name, score: s.score, composition: s.composition, members: s.perMember });
  }

  await audit({ actorId: admin.id, action: "GENERATE_TEAMS", entity: "Team", meta: { count: created.length } });

  return NextResponse.json({
    ok: true,
    generated: created.length,
    waitingCount: waiting.length,
    suggestions: created,
  });
}
