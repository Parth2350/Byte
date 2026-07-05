import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { awardByteCoins } from "@/lib/bytecoins";
import { notify } from "@/lib/notifications";
import { sendRegistrationEmail } from "@/lib/email";
import { audit } from "@/lib/audit";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export async function POST(req: Request) {
  try {
    const rl = rateLimit(`register:${clientIp(req)}`, 8, 60_000);
    if (!rl.ok) return NextResponse.json({ error: "Too many attempts. Please try again shortly." }, { status: 429 });

    const json = await req.json();
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(data.password, 10);

    // profile is "complete" when the matching-relevant fields are filled
    const profileComplete = Boolean(
      data.skills.length && data.college && data.branch && data.year
    );

    // group registration (lets the matching engine treat duos as a single unit)
    const registration = await prisma.registration.create({
      data: { type: data.registrationType, preferredDomain: data.domain, note: data.partnerEmail || undefined },
    });

    // optional referral
    let referredById: string | undefined;
    if (data.referralCode) {
      const ref = await prisma.user.findUnique({ where: { referralCode: data.referralCode } });
      if (ref) referredById = ref.id;
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashed,
        phone: data.phone || undefined,
        college: data.college,
        branch: data.branch,
        year: data.year,
        skills: data.skills,
        interests: data.interests ?? [],
        experience: data.experience,
        domain: data.domain,
        availability: data.availability || undefined,
        githubUrl: data.githubUrl || undefined,
        linkedinUrl: data.linkedinUrl || undefined,
        portfolioUrl: data.portfolioUrl || undefined,
        resumeUrl: data.resumeUrl || undefined,
        registrationType: data.registrationType,
        participantStatus: "WAITING",
        profileComplete,
        registrationId: registration.id,
        referredById,
      },
    });

    // link an existing partner into the same DUO registration
    if (data.registrationType === "DUO" && data.partnerEmail) {
      const partner = await prisma.user.findUnique({
        where: { email: data.partnerEmail.toLowerCase() },
      });
      if (partner && !partner.teamId) {
        await prisma.user.update({
          where: { id: partner.id },
          data: { registrationId: registration.id, registrationType: "DUO" },
        });
      }
    }

    // ── ByteCoins rewards ──
    let balance = await awardByteCoins({ userId: user.id, reason: "REGISTER", description: "Registration bonus", once: true });
    if (profileComplete) {
      balance = await awardByteCoins({ userId: user.id, reason: "PROFILE_COMPLETE", description: "Completed profile", once: true });
    }
    if (referredById) {
      await awardByteCoins({ userId: referredById, reason: "REFERRAL", description: `Referred ${user.name}` });
    }

    await notify({
      userId: user.id,
      type: "INFO",
      title: "Welcome to BYTE! 🎉",
      message: `You're registered and earned ${balance} ByteCoins. Complete your profile to earn more.`,
      link: "/dashboard",
    });

    await sendRegistrationEmail(user.email, user.name, balance);
    await audit({ actorId: user.id, action: "REGISTER", entity: "User", entityId: user.id });

    return NextResponse.json({ ok: true, userId: user.id, byteCoins: balance });
  } catch (e) {
    console.error("[register] error:", e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
