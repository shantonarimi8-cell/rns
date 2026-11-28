import { NextResponse } from "../../../../lib/next-compat";
import { db } from "../../../../src/prisma/db";
import { getAdminUser } from "../../../../lib/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const products = await db.orm.public.Product.all();
    const product = products.find((p) => p.id === productId);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      categoryId: product.categoryId,
    });
  } catch (error) {
    console.error("Failed to load product:", error);

    return NextResponse.json(
      { error: "Failed to load product" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const imageUrl = String(body.imageUrl ?? "").trim();
    const price = Number(body.price);
    const stock = Number(body.stock);
    const categoryId = Number(body.categoryId);
    const isActive = Boolean(body.isActive);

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

    if (!products.some((p) => p.id === productId)) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (!categories.some((c) => c.id === categoryId)) {
      return NextResponse.json(
        { error: "Please choose a category" },
        { status: 400 }
      );
    }

    await db.orm.public.Product.where({ id: productId }).update({
      name,
      description: description || null,
      price: String(price),
      stock,
      imageUrl: imageUrl || null,
      isActive,
      categoryId,
    });

    return NextResponse.json({ id: productId });
  } catch (error) {
    console.error("Failed to update product:", error);

    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}