import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/ratelimit";
import { audit } from "@/lib/audit";

/** POST /api/contact — public contact form (rate-limited, stored in DB). */
export async function POST(req: Request) {
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many messages — please try again in a minute." }, { status: 429 });
  }

  const parsed = contactSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten() }, { status: 400 });
  }

  const msg = await prisma.contactMessage.create({ data: parsed.data });
  await audit({ action: "CONTACT_MESSAGE", entity: "ContactMessage", entityId: msg.id, meta: { email: parsed.data.email } });

  return NextResponse.json({ ok: true });
}
