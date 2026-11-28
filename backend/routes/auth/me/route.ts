import { cookies, NextResponse } from "../../../lib/next-compat";
import { SESSION_COOKIE, verifySessionToken } from "../../../lib/session";
import { db } from "../../../src/prisma/db";

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Member";
  const words = local.replace(/[0-9._-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "Member";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value || cookieStore.get("rns_session")?.value;

  if (!raw) {
    return NextResponse.json({ user: null });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "rnsadmin2026@gmail.com")
    .trim()
    .toLowerCase();

  const userId = verifySessionToken(raw);
  if (userId) {
    try {
      const users = await db.orm.public.User.all();
      const matched = users.find((u) => Number(u.id) === Number(userId));
      if (matched) {
        const record = matched as Record<string, unknown>;
        const email = String(record.email || adminEmail).trim().toLowerCase();
        const role =
          email === adminEmail || record.role === "admin" ? "admin" : "customer";
        return NextResponse.json({
          user: {
            id: Number(record.id) || userId,
            name: String(record.name || (role === "admin" ? "Admin" : nameFromEmail(email))),
            email,
            role,
          },
        });
      }
    } catch {
      // Fallback if ORM query is unavailable
    }

    return NextResponse.json({
      user: {
        id: userId,
        name: "Admin",
        email: adminEmail,
        role: "admin",
      },
    });
  }

  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!parsed?.email) {
      return NextResponse.json({ user: null });
    }
    const email = String(parsed.email).trim().toLowerCase();
    const role =
      email === adminEmail || parsed.role === "admin" ? "admin" : "customer";

    return NextResponse.json({
      user: {
        id: Number(parsed.id) || 1,
        name: String(parsed.name || (role === "admin" ? "Admin" : nameFromEmail(email))),
        email,
        role,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}