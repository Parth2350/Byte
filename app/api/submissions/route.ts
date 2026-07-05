import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/rbac";
import { projectSchema } from "@/lib/validations";
import { awardByteCoins } from "@/lib/bytecoins";
import { notify } from "@/lib/notifications";
import { sendSubmissionEmail } from "@/lib/email";
import { audit } from "@/lib/audit";

/** GET — the current user's team project (for the submission tab). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { team: { include: { project: true, members: true } } },
  });
  return NextResponse.json({ team: dbUser?.team ?? null, project: dbUser?.team?.project ?? null });
}

/** POST — team leader saves a draft or submits the final project. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { team: { include: { members: true, project: true } } },
  });
  const team = dbUser?.team;
  if (!team) return NextResponse.json({ error: "You are not in a team yet." }, { status: 400 });
  if (team.leaderId !== user.id) {
    return NextResponse.json({ error: "Only the team leader can submit." }, { status: 403 });
  }

  const parsed = projectSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;
  const status = d.submit ? "SUBMITTED" : "DRAFT";

  const project = await prisma.project.upsert({
    where: { teamId: team.id },
    update: {
      name: d.name,
      description: d.description,
      problemStatement: d.problemStatement || undefined,
      domain: d.domain,
      techStack: d.techStack,
      githubUrl: d.githubUrl || undefined,
      demoUrl: d.demoUrl || undefined,
      presentationUrl: d.presentationUrl || undefined,
      videoUrl: d.videoUrl || undefined,
      status,
      submittedAt: d.submit ? new Date() : undefined,
    },
    create: {
      teamId: team.id,
      name: d.name,
      description: d.description,
      problemStatement: d.problemStatement || undefined,
      domain: d.domain,
      techStack: d.techStack,
      githubUrl: d.githubUrl || undefined,
      demoUrl: d.demoUrl || undefined,
      presentationUrl: d.presentationUrl || undefined,
      videoUrl: d.videoUrl || undefined,
      status,
      submittedAt: d.submit ? new Date() : undefined,
    },
  });

  if (d.submit) {
    await prisma.submission.create({ data: { projectId: project.id, status: "SUBMITTED" } });
    // reward every member for an on-time submission
    for (const m of team.members) {
      await awardByteCoins({ userId: m.id, reason: "SUBMISSION", description: `Submitted ${d.name}`, once: true });
      await notify({ userId: m.id, type: "SUBMISSION", title: "📦 Project submitted!", message: `${d.name} is in for judging. +ByteCoins earned 🪙`, link: "/dashboard?tab=submission" });
    }
    if (dbUser?.email) await sendSubmissionEmail(dbUser.email, dbUser.name, d.name);
    await audit({ actorId: user.id, action: "SUBMIT_PROJECT", entity: "Project", entityId: project.id });
  }

  return NextResponse.json({ ok: true, status, project });
}
