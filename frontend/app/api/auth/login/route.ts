import { NextRequest, NextResponse } from "next/server";

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Member";
  const words = local.replace(/[0-9._-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "Member";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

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

    const role = email.includes("admin") ? "admin" : "customer";
    const name = String(body?.name || "").trim() || nameFromEmail(email);
    const user = { id: 1, name, email, role };

    const response = NextResponse.json({ ok: true, user });
    response.cookies.set("rns_session", encodeURIComponent(JSON.stringify(user)), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }
}
