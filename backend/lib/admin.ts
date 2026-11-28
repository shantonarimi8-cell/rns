import { cookies } from "./next-compat";
import { db } from "../src/prisma/db";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
};

/**
 * Returns the logged-in user if their email matches ADMIN_EMAIL,
 * otherwise null.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

  if (!adminEmail) {
    return null;
  }

  const cookieStore = await cookies();
  const userId = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  if (!userId) {
    return null;
  }

  const users = await db.orm.public.User.all();
  const user = users.find((u) => u.id === userId);

  if (!user || String(user.email || "").trim().toLowerCase() !== adminEmail) {
    return null;
  }

  return { id: user.id, name: user.name, email: user.email };
}