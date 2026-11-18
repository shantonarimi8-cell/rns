import { NextResponse } from "../../../../lib/next-compat";
import { db } from "../../../../src/prisma/db";
import { getAdminUser } from "../../../../lib/admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ALLOWED_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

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

    const body = await request.json();
    const status = String(body.status ?? "");

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const orders = await db.orm.public.Order.all();
    const order = orders.find((o) => o.id === orderId);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "Cancelled") {
      return NextResponse.json(
        { error: "A cancelled order cannot be changed" },
        { status: 400 }
      );
    }

    if (status === "Cancelled") {
      const [items, products] = await Promise.all([
        db.orm.public.OrderItem.all(),
        db.orm.public.Product.all(),
      ]);

      for (const item of items.filter((i) => i.orderId === orderId)) {
        const product = products.find((p) => p.id === item.productId);

        if (product) {
          await db.orm.public.Product.where({ id: product.id }).update({
            stock: product.stock + item.quantity,
          });
        }
      }
    }

    await db.orm.public.Order.where({ id: orderId }).update({ status });

    return NextResponse.json({ id: orderId, status });
  } catch (error) {
    console.error("Failed to update order:", error);

    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}