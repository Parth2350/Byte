import { prisma } from "@/lib/prisma";

/** Append an entry to the AuditLog. Never throws (logging must not break flows). */
export async function audit(params: {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        meta: params.meta as object | undefined,
      },
    });
  } catch (e) {
    console.error("[audit] failed:", e);
  }
}
