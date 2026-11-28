import { NextResponse } from "../../lib/next-compat";
import { db } from "../../src/prisma/db";

export async function GET() {
  try {
    const categories = await db.orm.public.Category.all();

    return NextResponse.json(
      categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))
    );
  } catch (error) {
    console.error("Failed to load categories:", error);

    return NextResponse.json(
      { error: "Failed to load categories" },
      { status: 500 }
    );
  }
}