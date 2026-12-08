import { compare } from "bcryptjs";
import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../lib/session";

const BCRYPT_HASH_PATTERN = /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/;

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Member";
  const words = local.replace(/[0-9._-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "Member";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }

  const credentials = body as { email?: unknown; password?: unknown };
  const email =
    typeof credentials.email === "string"
      ? credentials.email.trim().toLowerCase()
      : "";
  const password =
    typeof credentials.password === "string" ? credentials.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  if (adminEmail && email === adminEmail) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const users = await db.orm.public.User.all();
  const matched = users.find(
    (user) => String(user.email || "").trim().toLowerCase() === email
  );

  if (!matched) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (!BCRYPT_HASH_PATTERN.test(matched.password)) {
    return NextResponse.json(
      {
        error:
          "This account uses an unsupported password format. The account was not changed; contact an administrator to arrange a password reset.",
      },
      { status: 409 }
    );
  }

  if (!(await compare(password, matched.password))) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const user = {
    id: matched.id,
    name: String(matched.name || nameFromEmail(email)),
    email: matched.email,
    role: "customer",
  };
  const token = createSessionToken(user.id);

  const response = NextResponse.json({ ok: true, user });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
