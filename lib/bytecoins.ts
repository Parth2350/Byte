import { prisma } from "@/lib/prisma";
import type { ByteCoinReason } from "@prisma/client";
import { BYTECOIN_RULES } from "@/lib/event-config";

/** Coins for a given rule key (REGISTER, REFERRAL, ...). */
export function coinsFor(reason: ByteCoinReason): number {
  return BYTECOIN_RULES.find((r) => r.key === reason)?.coins ?? 0;
}

/**
 * Award ByteCoins to a user (atomic). Writes a ledger entry + updates balance.
 * `once: true` prevents awarding the same reason twice (idempotent rewards).
 */
export async function awardByteCoins(opts: {
  userId: string;
  reason: ByteCoinReason;
  amount?: number;
  description?: string;
  once?: boolean;
}): Promise<number> {
  const amount = opts.amount ?? coinsFor(opts.reason);
  if (amount === 0) {
    const u = await prisma.user.findUnique({ where: { id: opts.userId } });
    return u?.byteCoins ?? 0;
  }

  return prisma.$transaction(async (tx) => {
    if (opts.once) {
      const existing = await tx.byteCoinTxn.findFirst({
        where: { userId: opts.userId, reason: opts.reason },
      });
      if (existing) {
        const u = await tx.user.findUnique({ where: { id: opts.userId } });
        return u?.byteCoins ?? 0;
      }
    }

    const user = await tx.user.update({
      where: { id: opts.userId },
      data: { byteCoins: { increment: amount } },
    });

    await tx.byteCoinTxn.create({
      data: {
        userId: opts.userId,
        amount,
        reason: opts.reason,
        description: opts.description,
        balanceAfter: user.byteCoins,
      },
    });

    return user.byteCoins;
  });
}

/** Spend (redeem) ByteCoins. Throws if balance is insufficient. */
export async function spendByteCoins(opts: {
  userId: string;
  amount: number;
  description?: string;
}): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: opts.userId } });
    if (!user) throw new Error("User not found");
    if (user.byteCoins < opts.amount) throw new Error("Insufficient ByteCoins");

    const updated = await tx.user.update({
      where: { id: opts.userId },
      data: { byteCoins: { decrement: opts.amount } },
    });

    await tx.byteCoinTxn.create({
      data: {
        userId: opts.userId,
        amount: -opts.amount,
        reason: "REDEEM",
        description: opts.description,
        balanceAfter: updated.byteCoins,
      },
    });

    return updated.byteCoins;
  });
}
