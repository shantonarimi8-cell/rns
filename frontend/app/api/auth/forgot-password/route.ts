import { NextRequest, NextResponse } from "next/server"; export async function POST(req: NextRequest) { try { const b = await req.json(); return NextResponse.json({ ok: true, user: b }); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); } }
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Email or account ID is required." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Direct password reset enabled for this account.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}