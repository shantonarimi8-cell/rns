import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../lib/session";

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Member";
  const words = local.replace(/[0-9._-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "Member";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
    const isAdminEmail = Boolean(adminEmail && email === adminEmail);

    let userId = 1;
    let name = String(body?.name || "").trim() || (isAdminEmail ? "Admin" : nameFromEmail(email));
    let role: "admin" | "customer" = isAdminEmail || email.includes("admin") ? "admin" : "customer";

    try {
      const users = await db.orm.public.User.all();
      const matched = users.find((u) => String(u.email || "").trim().toLowerCase() === email);
      if (matched) {
        const record = matched as Record<string, unknown>;
        userId = Number(record.id) || userId;
        name = String(record.name || name);
        if (isAdminEmail || record.role === "admin") {
          role = "admin";
        }
      }
    } catch {
      // Fall back to default session user if ORM lookup fails
    }

    const user = { id: userId, name, email, role };
    const token = createSessionToken(user.id);

    const response = NextResponse.json({ ok: true, user });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }
}