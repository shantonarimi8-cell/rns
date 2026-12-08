import { NextResponse } from "../../../lib/next-compat";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Password recovery is unavailable. Contact the store administrator through a verified support channel; no password was changed.",
    },
    { status: 503 }
  );
}