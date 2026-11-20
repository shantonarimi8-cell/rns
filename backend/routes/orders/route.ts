import { NextResponse, cookies } from "../../lib/next-compat";
import { db } from "../../src/prisma/db";
import { SESSION_COOKIE, verifySessionToken } from "../../lib/session";

type OrderItemInput = {
  productId: number;
  quantity: number;
  size?: string;
};

function detectDeviceUsed(request: Request): string {
  const ua = request.headers.get("user-agent") || "";
  const normalized = ua.toLowerCase();

  if (!normalized) {
    return "Unknown";
  }

  if (
    /ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(normalized)
  ) {
    return "Tablet";
  }

  if (
    /mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini|windows phone/i.test(
      normalized
    )
  ) {
    return "Mobile";
  }

  return "Desktop";
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userId = verifySessionToken(
      cookieStore.get(SESSION_COOKIE)?.value
    );

    if (!userId) {
      return NextResponse.json(
        { error: "Please login to see your orders" },
        { status: 401 }
      );
    }

    const allOrders = await db.orm.public.Order.all();
    const allItems = await db.orm.public.OrderItem.all();
    const allProducts = await db.orm.public.Product.all();

    const myOrders = allOrders
      .filter((order) => Number(order.userId) === Number(userId))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .map((order) => ({
        id: order.id,
        status: order.status,
        paymentMethod: order.paymentMethod ?? "Cash on Delivery",
        deviceUsed: order.deviceUsed ?? "Unknown",
        total: Number(order.total),
        items: allItems
          .filter((item) => Number(item.orderId) === Number(order.id))
          .map((item) => ({
            id: item.id,
            name:
              allProducts.find((p) => Number(p.id) === Number(item.productId))
                ?.name ?? "Unknown product",
            quantity: Number(item.quantity),
            price: Number(item.price),
            size: item.size ?? null,
          })),
      }));

    return NextResponse.json(myOrders);
  } catch (error) {
    console.error("Failed to load orders:", error);
    const message =
      error instanceof Error ? error.message : "Failed to load orders";

    return NextResponse.json(
      { error: "Failed to load orders", details: message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = verifySessionToken(
      cookieStore.get(SESSION_COOKIE)?.value
    );

    if (!userId) {
      return NextResponse.json(
        { error: "Please login to place an order" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const paymentMethod =
      String(body.paymentMethod ?? "").trim() || "Cash on Delivery";
    const deviceUsed = detectDeviceUsed(request);
    const items: OrderItemInput[] = Array.isArray(body.items)
      ? body.items
      : [];

    if (!customerName || !customerPhone || !address) {
      return NextResponse.json(
        { error: "Name, phone and address are required" },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const products = await db.orm.public.Product.all();

    let total = 0;
    const lines: {
      productId: number;
      quantity: number;
      price: number;
      size: string | null;
    }[] = [];

    const requestedQtyByProduct = new Map<number, number>();

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      const size =
        typeof item.size === "string" && item.size.trim().length > 0
          ? item.size.trim()
          : null;

      if (
        !Number.isInteger(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return NextResponse.json(
          { error: "Invalid item in cart" },
          { status: 400 }
        );
      }

      const product = products.find((p) => Number(p.id) === productId);

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: "A product in your cart is no longer available" },
          { status: 400 }
        );
      }

      const cumulativeQty =
        (requestedQtyByProduct.get(productId) ?? 0) + quantity;
      requestedQtyByProduct.set(productId, cumulativeQty);

      if (Number(product.stock) < cumulativeQty) {
        return NextResponse.json(
          { error: `Not enough stock for ${product.name}` },
          { status: 400 }
        );
      }

      const price = Number(product.price);
      total += price * quantity;
      lines.push({ productId, quantity, price, size });
    }

    const orderPayload: Record<string, unknown> = {
      customerName,
      customerPhone,
      address,
      paymentMethod,
      deviceUsed,
      status: "Processing",
      total: String(total),
      userId: Number(userId),
    };

    let order;
    try {
      order = await db.orm.public.Order.create(orderPayload);
    } catch {
      // Fallback in case ORM schema cache doesn't recognize deviceUsed yet
      const fallbackPayload = { ...orderPayload };
      delete fallbackPayload.deviceUsed;
      order = await db.orm.public.Order.create(fallbackPayload);
    }

    for (const line of lines) {
      const itemPayload: Record<string, unknown> = {
        orderId: order.id,
        productId: line.productId,
        quantity: line.quantity,
        price: String(line.price),
      };

      if (line.size) {
        itemPayload.size = line.size;
      }

      try {
        await db.orm.public.OrderItem.create(itemPayload);
      } catch {
        // Fallback if OrderItem table doesn't have a size column
        const fallbackItem = { ...itemPayload };
        delete fallbackItem.size;
        await db.orm.public.OrderItem.create(fallbackItem);
      }
    }

    for (const [productId, totalSold] of requestedQtyByProduct.entries()) {
      const product = products.find((p) => Number(p.id) === productId)!;
      const nextStock = Math.max(0, Number(product.stock) - totalSold);
      await db.orm.public.Product.where({ id: productId }).update({
        stock: nextStock,
      });
    }

    return NextResponse.json(
      { id: order.id, total, paymentMethod, deviceUsed },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create order:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create order";

    return NextResponse.json(
      { error: "Failed to create order", details: message },
      { status: 500 }
    );
  }
}