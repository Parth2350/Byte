import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/rbac";

/** Full profile bundle for the participant dashboard. */
export async function GET() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    include: {
      team: { include: { members: { select: { id: true, name: true, email: true, image: true, college: true, experience: true } }, project: true, invitations: true, leader: { select: { id: true, name: true } } } },
      invitations: { include: { team: { include: { members: { select: { id: true, name: true } } } } } },
      notifications: { orderBy: { createdAt: "desc" }, take: 15 },
      byteTxns: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { password: _pw, ...safe } = user;
  const unread = user.notifications.filter((n) => !n.read).length;

  return NextResponse.json({ user: safe, unread });
}
