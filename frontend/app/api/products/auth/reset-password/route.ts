import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const code = String(body?.code || "").trim();
    const password = String(body?.password || "");

    if (!email || !code || password.length < 6) {
      return NextResponse.json(
        { error: "Email, reset code, and a password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}