import { hash } from "bcryptjs";
import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";

type UserCreateInput = Parameters<typeof db.orm.public.User.create>[0];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid registration request." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid registration request." },
      { status: 400 }
    );
  }

  const registration = body as {
    name?: unknown;
    fullName?: unknown;
    email?: unknown;
    phone?: unknown;
    password?: unknown;
  };
  const name = (
    typeof registration.name === "string"
      ? registration.name
      : typeof registration.fullName === "string"
        ? registration.fullName
        : ""
  ).trim();
  const email =
    typeof registration.email === "string"
      ? registration.email.trim().toLowerCase()
      : "";
  const phone =
    typeof registration.phone === "string" ? registration.phone.trim() : "";
  const password =
    typeof registration.password === "string" ? registration.password : "";

  if (!name) {
    return NextResponse.json(
      { error: "Full name is required." },
      { status: 400 }
    );
  }

  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  if (adminEmail && email === adminEmail) {
    return NextResponse.json(
      { error: "This email is reserved for administrator sign-in." },
      { status: 409 }
    );
  }

  const users = await db.orm.public.User.all();
  if (
    users.some(
      (user) => String(user.email || "").trim().toLowerCase() === email
    )
  ) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const userInput: UserCreateInput = {
    name,
    email,
    password: await hash(password, 10),
    phone: phone || null,
  };
  const user = await db.orm.public.User.create(userInput);

  return NextResponse.json(
    {
      ok: true,
      message: "Account created successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: "customer",
      },
    },
    { status: 201 }
  );
}
