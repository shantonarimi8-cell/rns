import { compare } from "bcryptjs";
import { NextResponse } from "../../../lib/next-compat";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../lib/session";
import { db } from "../../../src/prisma/db";

const BCRYPT_HASH_PATTERN = /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export async function POST(request: Request) {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!adminEmail || !passwordHash) {
    return NextResponse.json(
      { error: "Admin sign-in is not configured." },
      { status: 503 }
    );
  }

  if (!BCRYPT_HASH_PATTERN.test(passwordHash)) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD_HASH must be a supported bcrypt hash." },
      { status: 503 }
    );
  }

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

  if (email !== adminEmail || !(await compare(password, passwordHash))) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const users = await db.orm.public.User.all();
  const admin = users.find(
    (user) => String(user.email || "").trim().toLowerCase() === adminEmail
  );

  if (!admin) {
    return NextResponse.json(
      {
        error:
          "Admin sign-in is configured, but no existing database user matches ADMIN_EMAIL.",
      },
      { status: 503 }
    );
  }

  const token = createSessionToken(admin.id);
  const response = NextResponse.json({
    ok: true,
    user: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: "admin",
    },
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return response;
}
