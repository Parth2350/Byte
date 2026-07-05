/**
 * BYTE — database seed.
 *  Run:  npm run db:seed
 *  Creates admins, judges, mentors, a realistic waiting pool (solos + duos),
 *  approved teams with projects & scores, sponsors, FAQs, timeline & more.
 *
 *  All demo accounts use the password:  password123
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SPONSORS, FAQS, TIMELINE } from "../lib/event-config";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding BYTE database...");
  const pw = await bcrypt.hash("password123", 10);

  // ── wipe (dev only) ──
  await prisma.byteCoinTxn.deleteMany();
  await prisma.score.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.project.deleteMany();
  await prisma.teamInvitation.deleteMany();
  await prisma.teamRequest.deleteMany();
  await prisma.mentorSession.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  // detach members before deleting teams
  await prisma.user.updateMany({ data: { teamId: null } });
  await prisma.team.deleteMany();
  await prisma.judge.deleteMany();
  await prisma.mentor.deleteMany();
  await prisma.user.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.sponsor.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.event.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.gallery.deleteMany();

  // ── staff ──
  const superAdmin = await prisma.user.create({
    data: { name: "Jai (Super Admin)", email: "superadmin@byte.dev", password: pw, role: "SUPER_ADMIN", college: "ByteBraniacs HQ" },
  });
  await prisma.user.create({
    data: { name: "Aarohi Admin", email: "admin@byte.dev", password: pw, role: "ADMIN", college: "ByteBraniacs HQ" },
  });

  const judge1 = await prisma.user.create({ data: { name: "Dr. Meera Iyer", email: "judge1@byte.dev", password: pw, role: "JUDGE" } });
  const judge2 = await prisma.user.create({ data: { name: "Rohan Kapoor", email: "judge2@byte.dev", password: pw, role: "JUDGE" } });
  await prisma.judge.create({ data: { userId: judge1.id, organization: "NeonCloud", expertise: ["AI", "Cloud"], bio: "Principal ML engineer." } });
  await prisma.judge.create({ data: { userId: judge2.id, organization: "QuantumPay", expertise: ["Web", "Security"], bio: "Staff engineer & startup mentor." } });

  const mentorUser = await prisma.user.create({ data: { name: "Sana Qureshi", email: "mentor1@byte.dev", password: pw, role: "MENTOR" } });
  await prisma.mentor.create({ data: { userId: mentorUser.id, organization: "ByteForge", expertise: ["Product", "UI/UX"], bio: "Design lead, ex-startup founder." } });

  // ── waiting pool (solos + duos) for the matching engine demo ──
  const colleges = ["DBIT", "VESIT", "TCET", "SPIT"];
  const make = (
    name: string,
    email: string,
    domain: string,
    skills: string[],
    interests: string[],
    experience: string,
    college: string,
    availability: string,
    regType: "INDIVIDUAL" | "DUO" = "INDIVIDUAL",
    registrationId?: string
  ) =>
    prisma.user.create({
      data: {
        name, email, password: pw, role: "PARTICIPANT",
        domain: domain as never, skills, interests, experience: experience as never,
        college, availability, branch: "Computer Engineering", year: "TE",
        registrationType: regType, participantStatus: "WAITING",
        githubUrl: `https://github.com/${email.split("@")[0]}`,
        profileComplete: true, byteCoins: 250,
        registration: registrationId ? { connect: { id: registrationId } } : { create: { type: regType, preferredDomain: domain as never } },
      },
    });

  // Solo individuals
  await make("Parth Sharma", "parth@byte.dev", "AI", ["python", "tensorflow", "pandas", "fastapi"], ["ml", "robotics"], "ADVANCED", "DBIT", "Full-time");
  await make("Rahul Verma", "rahul@byte.dev", "AI", ["python", "pytorch", "react", "node"], ["ml", "web"], "INTERMEDIATE", "DBIT", "Full-time");
  await make("Yash Patel", "yash@byte.dev", "AI", ["python", "numpy", "flask", "docker"], ["ml", "cloud"], "INTERMEDIATE", "DBIT", "Full-time");
  await make("Isha Nair", "isha@byte.dev", "WEB", ["react", "nextjs", "typescript", "tailwind"], ["web", "design"], "ADVANCED", "VESIT", "Evenings");
  await make("Karan Mehta", "karan@byte.dev", "WEB", ["node", "express", "mongodb", "react"], ["web", "backend"], "INTERMEDIATE", "VESIT", "Evenings");
  await make("Neha Gupta", "neha@byte.dev", "WEB", ["vue", "css", "figma", "javascript"], ["web", "design"], "BEGINNER", "VESIT", "Evenings");
  await make("Aditya Rao", "aditya@byte.dev", "BLOCKCHAIN", ["solidity", "react", "ethers", "hardhat"], ["web3", "defi"], "ADVANCED", "TCET", "Weekends");
  await make("Sneha Joshi", "sneha@byte.dev", "UIUX", ["figma", "framer", "css", "react"], ["design", "web"], "INTERMEDIATE", "TCET", "Weekends");
  await make("Vikram Singh", "vikram@byte.dev", "CYBER", ["python", "linux", "networking", "burp"], ["security", "ctf"], "ADVANCED", "SPIT", "Full-time");

  // A duo (registered together) — engine will complete it with one individual → Duo + I
  const duoReg = await prisma.registration.create({ data: { type: "DUO", preferredDomain: "WEB" as never } });
  await make("Ananya Das", "ananya@byte.dev", "WEB", ["react", "typescript", "graphql"], ["web", "ai"], "INTERMEDIATE", "DBIT", "Full-time", "DUO", duoReg.id);
  await make("Dev Malhotra", "dev@byte.dev", "WEB", ["node", "postgres", "docker"], ["backend", "cloud"], "INTERMEDIATE", "DBIT", "Full-time", "DUO", duoReg.id);

  // give a couple of them referral/marketing ByteCoins history
  const parth = await prisma.user.findUnique({ where: { email: "parth@byte.dev" } });
  if (parth) {
    await prisma.byteCoinTxn.createMany({
      data: [
        { userId: parth.id, amount: 100, reason: "REGISTER", description: "Registration bonus", balanceAfter: 100 },
        { userId: parth.id, amount: 150, reason: "PROFILE_COMPLETE", description: "Completed profile", balanceAfter: 250 },
      ],
    });
  }

  // ── one already-APPROVED team with a submitted project + scores ──
  const t1a = await prisma.user.create({ data: { name: "Ria Kulkarni", email: "ria@byte.dev", password: pw, role: "TEAM_LEADER", domain: "AI" as never, skills: ["python", "llm", "react"], experience: "EXPERT" as never, college: "DBIT", participantStatus: "TEAMED", profileComplete: true, byteCoins: 600 } });
  const t1b = await prisma.user.create({ data: { name: "Arjun Pillai", email: "arjun@byte.dev", password: pw, role: "PARTICIPANT", domain: "AI" as never, skills: ["node", "vectordb", "docker"], experience: "ADVANCED" as never, college: "DBIT", participantStatus: "TEAMED", profileComplete: true, byteCoins: 400 } });
  const t1c = await prisma.user.create({ data: { name: "Tara Shah", email: "tara@byte.dev", password: pw, role: "PARTICIPANT", domain: "UIUX" as never, skills: ["figma", "react", "tailwind"], experience: "INTERMEDIATE" as never, college: "DBIT", participantStatus: "TEAMED", profileComplete: true, byteCoins: 400 } });

  const team1 = await prisma.team.create({
    data: {
      name: "Team Nexus 01", status: "APPROVED", compatibilityScore: 91, domain: "AI" as never,
      leaderId: t1a.id, approvedAt: new Date(),
      members: { connect: [{ id: t1a.id }, { id: t1b.id }, { id: t1c.id }] },
      request: { create: { status: "COMPLETED", score: 91, candidateMeta: [ { id: t1a.id, name: "Ria Kulkarni", score: 95 }, { id: t1b.id, name: "Arjun Pillai", score: 91 }, { id: t1c.id, name: "Tara Shah", score: 88 } ] } },
    },
  });
  await prisma.user.updateMany({ where: { id: { in: [t1a.id, t1b.id, t1c.id] } }, data: { teamId: team1.id } });

  const project1 = await prisma.project.create({
    data: {
      teamId: team1.id, name: "MediMind AI", status: "UNDER_REVIEW",
      description: "An AI triage assistant that helps rural clinics prioritise patients using symptom analysis and a retrieval-augmented LLM.",
      problemStatement: "Healthcare access in rural areas",
      domain: "AI" as never, techStack: ["Next.js", "FastAPI", "LangChain", "Postgres"],
      githubUrl: "https://github.com/bytebraniacs/medimind", demoUrl: "https://medimind.demo", submittedAt: new Date(),
    },
  });
  await prisma.score.create({ data: { projectId: project1.id, judgeId: judge1.id, innovation: 9, technical: 8, uiux: 8, scalability: 7, impact: 9, presentation: 8, total: ((9+8+8+7+9+8)/60)*100, feedback: "Strong impact and solid ML pipeline." } });

  // ── content: sponsors, FAQs, timeline, announcements, gallery ──
  await prisma.sponsor.createMany({
    data: SPONSORS.map((s, i) => ({ name: s.name, tier: s.tier.toUpperCase() as never, logoUrl: s.logo, order: i, active: true })),
  });
  await prisma.fAQ.createMany({ data: FAQS.map((f, i) => ({ question: f.q, answer: f.a, order: i })) });
  await prisma.event.createMany({ data: TIMELINE.map((t, i) => ({ title: `${t.day}: ${t.title}`, description: t.desc, type: "ROUND" as never, order: i })) });
  await prisma.announcement.createMany({
    data: [
      { title: "Registrations are LIVE! 🚀", body: "BYTE 2026 registrations are open. Register solo or as a duo and let our engine find your dream team.", pinned: true, authorId: superAdmin.id },
      { title: "Problem statements drop Aug 14", body: "Get ready — 36 hours of building starts soon. Sharpen your stack!", authorId: superAdmin.id },
    ],
  });
  await prisma.gallery.createMany({
    data: [1, 2, 3, 4, 5, 6].map((n) => ({ title: `BYTE Highlight ${n}`, imageUrl: `https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&q=60&sig=${n}`, order: n })),
  });

  console.log("✅ Seed complete.");
  console.log("   Admin login : admin@byte.dev / password123");
  console.log("   Judge login : judge1@byte.dev / password123");
  console.log("   Participant : parth@byte.dev / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
