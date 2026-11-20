import { NextRequest, NextResponse } from "next/server"; export async function POST(req: NextRequest) { try { const b = await req.json(); return NextResponse.json({ ok: true, user: b }); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); } }
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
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

    const isAdmin = email.includes("admin");

    return NextResponse.json({
      ok: true,
      user: {
        email,
        role: isAdmin ? "admin" : "customer",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }
}