import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "../../../src/prisma/db";
import { SESSION_COOKIE, verifySessionToken } from "../../lib/session";

async function getUserId() {
  const cookieStore = await cookies();

  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

// Returns the logged-in user's wishlist with product details.
export async function GET() {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        { error: "Please login to use your wishlist" },
        { status: 401 }
      );
    }

    const [entries, products] = await Promise.all([
      db.orm.public.Wishlist.all(),
      db.orm.public.Product.all(),
    ]);

    const list = entries
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => b.id - a.id)
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);

        return product && product.isActive
          ? {
              id: product.id,
              name: product.name,
              price: Number(product.price),
              stock: product.stock,
              imageUrl: product.imageUrl,
            }
          : null;
      })
      .filter((item) => item !== null);

    return NextResponse.json(list);
  } catch (error) {
    console.error("Failed to load wishlist:", error);

    return NextResponse.json(
      { error: "Failed to load wishlist" },
      { status: 500 }
    );
  }
}

// Adds the product if it is not in the wishlist, removes it if it is.
export async function POST(request: Request) {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        { error: "Please login to use your wishlist" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId = Number(body.productId);

    if (!Number.isInteger(productId)) {
      return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    }

    const [entries, products] = await Promise.all([
      db.orm.public.Wishlist.all(),
      db.orm.public.Product.all(),
    ]);

    if (!products.some((p) => p.id === productId)) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const existing = entries.find(
      (entry) => entry.userId === userId && entry.productId === productId
    );

    if (existing) {
      await db.orm.public.Wishlist.where({ id: existing.id }).delete();

      return NextResponse.json({ wishlisted: false });
    }

    await db.orm.public.Wishlist.create({ userId, productId });

    return NextResponse.json({ wishlisted: true });
  } catch (error) {
    console.error("Failed to update wishlist:", error);

    return NextResponse.json(
      { error: "Failed to update wishlist" },
      { status: 500 }
    );
  }
}