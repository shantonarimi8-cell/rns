import { NextRequest, NextResponse } from "next/server"; export async function POST(req: NextRequest) { try { const b = await req.json(); return NextResponse.json({ ok: true, user: b }); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); } }
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const role = body?.role === "admin" ? "admin" : "customer";
    const password = String(body?.password || "");

    if (!email || password.length < 6) {
      return NextResponse.json(
        { error: "Account email/ID and a password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      role,
      email,
      message: "Password updated successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}