import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";
import { getAdminUser } from "../../../lib/admin";

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [orders, items, products] = await Promise.all([
      db.orm.public.Order.all(),
      db.orm.public.OrderItem.all(),
      db.orm.public.Product.all(),
    ]);

    const list = orders
      .map((order) => ({
        id: order.id,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        address: order.address,
        paymentMethod: order.paymentMethod,
        status: order.status,
        total: Number(order.total),
        items: items
          .filter((item) => item.orderId === order.id)
          .map((item) => ({
            id: item.id,
            name:
              products.find((p) => p.id === item.productId)?.name ??
              "Unknown product",
            quantity: item.quantity,
            price: Number(item.price),
          })),
      }))
      .sort((a, b) => b.id - a.id);

    return NextResponse.json(list);
  } catch (error) {
    console.error("Failed to load admin orders:", error);

    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}