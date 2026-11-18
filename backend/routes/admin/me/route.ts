import { NextResponse } from "../../../lib/next-compat";
import { getAdminUser } from "../../../lib/admin";

export async function GET() {
  const admin = await getAdminUser();

  if (!admin) {
    return NextResponse.json({ admin: false }, { status: 403 });
  }

  return NextResponse.json({ admin: true, user: admin });
}