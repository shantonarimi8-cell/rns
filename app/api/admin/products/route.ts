import { NextResponse } from "next/server";
import { db } from "../../../../src/prisma/db";
import { getAdminUser } from "../../../lib/admin";

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [products, categories] = await Promise.all([
      db.orm.public.Product.all(),
      db.orm.public.Category.all(),
    ]);

    const list = products
      .map((product) => ({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        stock: product.stock,
        isActive: product.isActive,
        category:
          categories.find((c) => c.id === product.categoryId)?.name ?? "-",
      }))
      .sort((a, b) => b.id - a.id);

    return NextResponse.json(list);
  } catch (error) {
    console.error("Failed to load admin products:", error);

    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}