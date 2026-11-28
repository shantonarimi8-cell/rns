import { NextResponse } from "../../../lib/next-compat";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("rns_session", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
