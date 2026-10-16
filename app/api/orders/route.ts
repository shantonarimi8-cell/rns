import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "../../../src/prisma/db";
import { SESSION_COOKIE, verifySessionToken } from "../../lib/session";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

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
      .filter((order) => order.userId === userId)
      .sort((a, b) => b.id - a.id)
      .map((order) => ({
        id: order.id,
        status: order.status,
        paymentMethod: order.paymentMethod,
        total: Number(order.total),
        items: allItems
          .filter((item) => item.orderId === order.id)
          .map((item) => ({
            id: item.id,
            name:
              allProducts.find((p) => p.id === item.productId)?.name ??
              "Unknown product",
            quantity: item.quantity,
            price: Number(item.price),
          })),
      }));

    return NextResponse.json(myOrders);
  } catch (error) {
    console.error("Failed to load orders:", error);

    return NextResponse.json(
      { error: "Failed to load orders" },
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

    const body = await request.json();

    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const paymentMethod = String(body.paymentMethod ?? "Cash on Delivery");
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
    const lines: { productId: number; quantity: number; price: number }[] =
      [];

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
        return NextResponse.json(
          { error: "Invalid item in cart" },
          { status: 400 }
        );
      }

      const product = products.find((p) => p.id === productId);

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: "A product in your cart is no longer available" },
          { status: 400 }
        );
      }

      if (product.stock < quantity) {
        return NextResponse.json(
          { error: `Not enough stock for ${product.name}` },
          { status: 400 }
        );
      }

      const price = Number(product.price);
      total += price * quantity;
      lines.push({ productId, quantity, price });
    }

    const order = await db.orm.public.Order.create({
      customerName,
      customerPhone,
      address,
      paymentMethod,
      status: "Processing",
      total,
      userId,
    });

    for (const line of lines) {
      await db.orm.public.OrderItem.create({
        orderId: order.id,
        productId: line.productId,
        quantity: line.quantity,
        price: line.price,
      });

      const product = products.find((p) => p.id === line.productId)!;

      await db.orm.public.Product.where({ id: line.productId }).update({
        stock: product.stock - line.quantity,
      });
    }

    return NextResponse.json({ id: order.id, total }, { status: 201 });
  } catch (error) {
    console.error("Failed to create order:", error);

    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}