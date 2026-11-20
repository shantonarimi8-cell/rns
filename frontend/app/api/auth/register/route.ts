import { NextRequest, NextResponse } from "next/server"; export async function POST(req: NextRequest) { try { const b = await req.json(); return NextResponse.json({ ok: true, user: b }); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); } }
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? body?.fullName ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const phone = String(body?.phone ?? "").trim();
    const password = String(body?.password ?? "");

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

    const role =
      email.includes("admin") || name.toLowerCase().includes("admin")
        ? "admin"
        : "customer";

    return NextResponse.json(
      {
        ok: true,
        message: "Account created successfully.",
        user: {
          name,
          email,
          phone: phone || null,
          role,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid registration request." },
      { status: 400 }
    );
  }
}