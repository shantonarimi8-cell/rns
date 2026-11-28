import { NextResponse } from "../../lib/next-compat";
import { db } from "../../src/prisma/db";

export type CatalogProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: number;
  category: {
    id: number;
    slug: string;
    name: string;
  };
};

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim().toLowerCase();
    const search = searchParams.get("search")?.trim().toLowerCase();

    const [dbProducts, dbCategories] = await Promise.all([
      db.orm.public.Product.all(),
      db.orm.public.Category.all(),
    ]);

    const categoryById = new Map<number, { id: number; slug: string; name: string }>();
    for (const c of dbCategories) {
      const catSlug = String(c.slug || makeSlug(String(c.name || ""))).toLowerCase();
      categoryById.set(Number(c.id), {
        id: Number(c.id),
        slug: catSlug,
        name: String(c.name || catSlug),
      });
    }

    let items: CatalogProduct[] = dbProducts
      .filter((p) => p.isActive !== false)
      .map((p) => {
        const catId = Number(p.categoryId) || 0;
        const cat = categoryById.get(catId) ?? {
          id: catId,
          slug: "general",
          name: "General",
        };
        return {
          id: Number(p.id),
          name: String(p.name || ""),
          slug: String(p.slug || makeSlug(String(p.name || ""))),
          description: p.description ? String(p.description) : null,
          price: Number(p.price) || 0,
          stock: Number(p.stock) || 0,
          imageUrl: p.imageUrl ? String(p.imageUrl) : null,
          isActive: p.isActive !== false,
          categoryId: catId,
          category: cat,
        };
      })
      .sort((a, b) => b.id - a.id);

    if (category && category !== "all") {
      items = items.filter(
        (item) =>
          item.category.slug.toLowerCase() === category ||
          item.category.name.toLowerCase() === category
      );
    }

    if (search) {
      const normalizedSearch = search === "3 piece" ? "three piece" : search;
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedSearch) ||
          (item.description ?? "").toLowerCase().includes(normalizedSearch) ||
          item.category.slug.toLowerCase().includes(normalizedSearch) ||
          item.category.name.toLowerCase().includes(normalizedSearch)
      );
    }

    return NextResponse.json(items);
  } catch (error) {
    console.error("Failed to load products from DB:", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
