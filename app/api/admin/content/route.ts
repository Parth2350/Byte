import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { audit } from "@/lib/audit";

/**
 * Generic admin content CRUD for landing/event content.
 *  GET    /api/admin/content?type=sponsor        → list
 *  POST   /api/admin/content { type, data }       → create
 *  PATCH  /api/admin/content { type, id, data }    → update
 *  DELETE /api/admin/content { type, id }          → delete
 * Supported types: sponsor · faq · announcement · gallery · event
 */
const delegate = (type: string) => {
  switch (type) {
    case "sponsor": return prisma.sponsor;
    case "faq": return prisma.fAQ;
    case "announcement": return prisma.announcement;
    case "gallery": return prisma.gallery;
    case "event": return prisma.event;
    default: return null;
  }
};

const orderBy = (type: string) =>
  type === "announcement" ? { createdAt: "desc" as const } : { order: "asc" as const };

export async function GET(req: Request) {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const type = new URL(req.url).searchParams.get("type") ?? "";
  const model = delegate(type);
  if (!model) return NextResponse.json({ error: "Unknown content type" }, { status: 400 });

  const items = await (model as any).findMany({ orderBy: orderBy(type) });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, data } = await req.json().catch(() => ({}));
  const model = delegate(type);
  if (!model || !data) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const item = await (model as any).create({ data });
  await audit({ actorId: admin.id, action: "CONTENT_CREATE", entity: type, entityId: item.id });
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(req: Request) {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, id, data } = await req.json().catch(() => ({}));
  const model = delegate(type);
  if (!model || !id) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const item = await (model as any).update({ where: { id }, data });
  await audit({ actorId: admin.id, action: "CONTENT_UPDATE", entity: type, entityId: id });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(req: Request) {
  const admin = await requireRole(ADMIN_ROLES);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, id } = await req.json().catch(() => ({}));
  const model = delegate(type);
  if (!model || !id) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  await (model as any).delete({ where: { id } });
  await audit({ actorId: admin.id, action: "CONTENT_DELETE", entity: type, entityId: id });
  return NextResponse.json({ ok: true });
}
