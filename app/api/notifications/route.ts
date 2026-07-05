import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/rbac";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ notifications, unread: notifications.filter((n) => !n.read).length });
}

/** PATCH — mark one (by id) or all notifications read. */
export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json().catch(() => ({ id: undefined }));

  await prisma.notification.updateMany({
    where: id ? { id, userId: user.id } : { userId: user.id, read: false },
    data: { read: true },
  });
  return NextResponse.json({ ok: true });
}
