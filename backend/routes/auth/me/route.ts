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
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE)?.value;

    if (!raw) {
      return NextResponse.json({ user: null });
    }

    const userId = verifySessionToken(raw);
    if (userId === null) {
      return NextResponse.json({ user: null });
    }

    const users = await db.orm.public.User.all();
    const matched = users.find((user) => user.id === userId);

    if (!matched) {
      return NextResponse.json({ user: null });
    }

    const email = String(matched.email || "").trim().toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
    const role = adminEmail && email === adminEmail ? "admin" : "customer";

    return NextResponse.json({
      user: {
        id: matched.id,
        name: String(
          matched.name || (role === "admin" ? "Admin" : nameFromEmail(email))
        ),
        email,
        role,
      },
    });
  } catch (error) {
    console.error("Failed to verify session user:", error);
    return NextResponse.json(
      { error: "Unable to verify session." },
      { status: 503 }
    );
  }
}