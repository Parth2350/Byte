import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

/** Create an in-app notification for a user. */
export async function notify(params: {
  userId: string;
  type?: NotificationType;
  title: string;
  message: string;
  link?: string;
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type ?? "INFO",
      title: params.title,
      message: params.message,
      link: params.link,
    },
  });
}

/** Notify many users at once. */
export async function notifyMany(
  userIds: string[],
  payload: { type?: NotificationType; title: string; message: string; link?: string }
) {
  if (userIds.length === 0) return;
  await prisma.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      type: payload.type ?? "INFO",
      title: payload.title,
      message: payload.message,
      link: payload.link,
    })),
  });
}
