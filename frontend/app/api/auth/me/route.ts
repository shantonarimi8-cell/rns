import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const raw = request.cookies.get("rns_session")?.value;
  if (!raw) {
    return NextResponse.json({ user: null });
  }

  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!parsed?.email) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        id: Number(parsed.id) || 1,
        name: String(parsed.name || parsed.email.split("@")[0] || "Member"),
        email: String(parsed.email),
        role: parsed.role === "admin" ? "admin" : "customer",
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
