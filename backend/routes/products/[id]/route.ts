import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const productId = Number(id);

    if (!Number.isInteger(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const products = await db.orm.public.Product.all();

    const product = products.find(
      (item) => item.id === productId
    );

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const safeProduct = {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
      categoryId: product.categoryId,
    };

    return NextResponse.json(safeProduct);
  } catch (error) {
    console.error("Failed to load product:", error);

    return NextResponse.json(
      { error: "Failed to load product" },
      { status: 500 }
    );
  }
}

