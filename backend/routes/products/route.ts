import { NextResponse } from "../../lib/next-compat";
import { db } from "../../src/prisma/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category");
    const search = searchParams.get("search")?.trim().toLowerCase();

    // Hidden products are never shown in the shop.
    let products = (await db.orm.public.Product.all()).filter(
      (product) => product.isActive
    );

    if (categorySlug) {
      const categories = await db.orm.public.Category.all();
      const category = categories.find((c) => c.slug === categorySlug);

      if (!category) {
        return NextResponse.json([]);
      }

      products = products.filter(
        (product) => product.categoryId === category.id
      );
    }

    if (search) {
      products = products.filter(
        (product) =>
          product.name.toLowerCase().includes(search) ||
          (product.description ?? "").toLowerCase().includes(search)
      );
    }

    const safeProducts = products.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      categoryId: product.categoryId,
    }));

    return NextResponse.json(safeProducts);
  } catch (error) {
    console.error("Failed to load products:", error);

    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}