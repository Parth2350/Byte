import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/leaderboard?limit=20 — top participants by ByteCoins. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 100);

  const users = await prisma.user.findMany({
    where: { role: { in: ["PARTICIPANT", "TEAM_LEADER"] } },
    orderBy: [{ byteCoins: "desc" }, { createdAt: "asc" }],
    take: limit,
    select: {
      id: true,
      name: true,
      college: true,
      byteCoins: true,
      team: { select: { name: true } },
    },
  });

  return NextResponse.json({
    leaderboard: users.map((u, i) => ({
      rank: i + 1,
      id: u.id,
      name: u.name,
      college: u.college,
      byteCoins: u.byteCoins,
      team: u.team?.name ?? null,
    })),
  });
}
