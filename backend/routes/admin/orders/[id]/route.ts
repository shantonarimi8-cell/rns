import { NextResponse } from "../../../../lib/next-compat";
import { db } from "../../../../src/prisma/db";
import { getAdminUser } from "../../../../lib/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ALLOWED_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

class OrderUpdateError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const statusValue = (body as { status?: unknown }).status;
    const status = String(statusValue ?? "");

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await db.transaction(async (tx) => {
      const order = await tx.orm.public.Order.first({ id: orderId });
      if (!order) {
        throw new OrderUpdateError("Order not found", 404);
      }

      if (order.status === "Cancelled") {
        throw new OrderUpdateError(
          "A cancelled order cannot be changed",
          409
        );
      }

      if (status === "Cancelled" && order.status !== "Processing") {
        throw new OrderUpdateError(
          "Only processing orders can be cancelled",
          409
        );
      }

      const updatedOrderCount = await tx.orm.public.Order.where({
        id: orderId,
        status: order.status,
      }).updateAndCount({ status });

      if (updatedOrderCount !== 1) {
        throw new OrderUpdateError(
          "The order status changed before this update. Refresh and try again.",
          409
        );
      }

      if (status !== "Cancelled") return;

      const items = await tx.orm.public.OrderItem.where({
        orderId,
      }).all();
      const quantitiesByProduct = new Map<number, number>();

      for (const item of items) {
        const quantity = Number(item.quantity);
        const productId = Number(item.productId);
        if (
          !Number.isSafeInteger(quantity) ||
          quantity < 1 ||
          !Number.isSafeInteger(productId) ||
          productId < 1
        ) {
          throw new OrderUpdateError(
            "Order items contain invalid quantities; stock was not restored.",
            409
          );
        }

        quantitiesByProduct.set(
          productId,
          (quantitiesByProduct.get(productId) ?? 0) + quantity
        );
      }

      const products = await tx.orm.public.Product.all();
      const productsById = new Map(
        products.map((product) => [Number(product.id), product])
      );

      for (const [productId, quantity] of [...quantitiesByProduct.entries()].sort(
        ([left], [right]) => left - right
      )) {
        const product = productsById.get(productId);
        if (!product) {
          throw new OrderUpdateError(
            "A product record is missing; stock was not restored.",
            409
          );
        }

        const stock = Number(product.stock);
        const restoredStock = stock + quantity;
        if (
          !Number.isSafeInteger(stock) ||
          stock < 0 ||
          !Number.isSafeInteger(restoredStock)
        ) {
          throw new OrderUpdateError(
            "Product stock is invalid; stock was not restored.",
            409
          );
        }

        const updatedProductCount = await tx.orm.public.Product.where({
          id: productId,
          stock,
        }).updateAndCount({ stock: restoredStock });

        if (updatedProductCount !== 1) {
          throw new OrderUpdateError(
            "Inventory changed during cancellation. Refresh and retry; no partial cancellation was saved.",
            409
          );
        }
      }
    });

    return NextResponse.json({ id: orderId, status });
  } catch (error) {
    if (error instanceof OrderUpdateError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("Failed to update order:", error);

    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}