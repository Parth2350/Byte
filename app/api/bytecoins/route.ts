import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/rbac";
import { awardByteCoins } from "@/lib/bytecoins";
import { BYTECOIN_RULES } from "@/lib/event-config";
import type { ByteCoinReason } from "@prisma/client";

const ONCE: ByteCoinReason[] = ["SOCIAL_SHARE", "WORKSHOP", "PROFILE_COMPLETE"];
const CLAIMABLE: ByteCoinReason[] = ["SOCIAL_SHARE", "WORKSHOP", "MARKETING_TASK"];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [dbUser, txns] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id }, select: { byteCoins: true, referralCode: true } }),
    prisma.byteCoinTxn.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 25 }),
  ]);

  return NextResponse.json({
    balance: dbUser?.byteCoins ?? 0,
    referralCode: dbUser?.referralCode,
    rules: BYTECOIN_RULES,
    transactions: txns,
  });
}

/** Claim a ByteCoin reward (marketing tasks, social shares, workshops). */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { action } = await req.json();
  if (!CLAIMABLE.includes(action)) {
    return NextResponse.json({ error: "This reward can't be self-claimed." }, { status: 400 });
  }

  const balance = await awardByteCoins({
    userId: user.id,
    reason: action,
    description: `Claimed: ${BYTECOIN_RULES.find((r) => r.key === action)?.action ?? action}`,
    once: ONCE.includes(action),
  });

  return NextResponse.json({ ok: true, balance });
}
