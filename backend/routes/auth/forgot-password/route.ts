import { NextResponse } from "../../../lib/next-compat";

export async function POST(request: Request) {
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