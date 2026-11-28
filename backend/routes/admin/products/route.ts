import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";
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

function makeSlug(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const imageUrl = String(body.imageUrl ?? "").trim();
    const price = Number(body.price);
    const stock = Number(body.stock);
    const categoryId = Number(body.categoryId);

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be greater than 0" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stock must be 0 or more" },
        { status: 400 }
      );
    }

    const [products, categories] = await Promise.all([
      db.orm.public.Product.all(),
      db.orm.public.Category.all(),
    ]);

    if (!categories.some((c) => c.id === categoryId)) {
      return NextResponse.json(
        { error: "Please choose a category" },
        { status: 400 }
      );
    }

    const baseSlug = makeSlug(name) || "product";
    const usedSlugs = new Set(products.map((p) => p.slug));
    let slug = baseSlug;
    let counter = 2;

    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const product = await db.orm.public.Product.create({
      name,
      slug,
      description: description || null,
      price: String(price),
      stock,
      imageUrl: imageUrl || null,
      isActive: true,
      categoryId,
    });

    return NextResponse.json({ id: product.id, name: product.name }, { status: 201 });
  } catch (error) {
    console.error("Failed to create product:", error);

    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}