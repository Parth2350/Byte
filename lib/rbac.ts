import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: string;
  byteCoins: number;
};

/** Returns the current session user (or null). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  return (session?.user as SessionUser) ?? null;
}

/** Throw-style guard for route handlers: returns user or null if unauthorized. */
export async function requireRole(roles: string[]): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (roles.length && !roles.includes(user.role)) return null;
  return user;
}

export const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];
export const JUDGE_ROLES = ["JUDGE", "ADMIN", "SUPER_ADMIN"];
