import { NextResponse, cookies } from "../../lib/next-compat";
import { db } from "../../src/prisma/db";
import { SESSION_COOKIE, verifySessionToken } from "../../lib/session";

type OrderItemInput = {
  productId: number;
  quantity: number;
  size?: string;
};

type OrderCreateInput = Parameters<typeof db.orm.public.Order.create>[0];
type OrderItemCreateInput = Parameters<typeof db.orm.public.OrderItem.create>[0];

class OrderRequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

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
      .map((order) => {
        const orderRecord = order as Record<string, unknown>;
        return {
          id: order.id,
          status: order.status,
          paymentMethod: order.paymentMethod ?? "Cash on Delivery",
          deviceUsed:
            typeof orderRecord.deviceUsed === "string" && orderRecord.deviceUsed
              ? orderRecord.deviceUsed
              : "Unknown",
          total: Number(order.total),
          items: allItems
            .filter((item) => Number(item.orderId) === Number(order.id))
            .map((item) => {
              const itemRecord = item as Record<string, unknown>;
              return {
                id: item.id,
                name:
                  allProducts.find((p) => Number(p.id) === Number(item.productId))
                    ?.name ?? "Unknown product",
                quantity: Number(item.quantity),
                price: Number(item.price),
                size:
                  typeof itemRecord.size === "string" && itemRecord.size
                    ? itemRecord.size
                    : null,
              };
            }),
        };
      });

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

    const body: unknown = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const requestBody = body as {
      customerName?: unknown;
      customerPhone?: unknown;
      address?: unknown;
      paymentMethod?: unknown;
      items?: unknown;
    };
    const customerName = String(requestBody.customerName ?? "").trim();
    const customerPhone = String(requestBody.customerPhone ?? "").trim();
    const address = String(requestBody.address ?? "").trim();
    const paymentMethod =
      String(requestBody.paymentMethod ?? "").trim() || "Cash on Delivery";
    const deviceUsed = detectDeviceUsed(request);
    const items: unknown[] = Array.isArray(requestBody.items)
      ? requestBody.items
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

    const lines: OrderItemInput[] = [];
    for (const item of items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return NextResponse.json(
          { error: "Invalid item in cart" },
          { status: 400 }
        );
      }

      const itemInput = item as { productId?: unknown; quantity?: unknown; size?: unknown };
      const productId = Number(itemInput.productId);
      const quantity = Number(itemInput.quantity);

      if (
        !Number.isSafeInteger(productId) ||
        productId < 1 ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        return NextResponse.json(
          { error: "Invalid item in cart" },
          { status: 400 }
        );
      }

      lines.push({
        productId,
        quantity,
        ...(typeof itemInput.size === "string" && itemInput.size.trim()
          ? { size: itemInput.size.trim() }
          : {}),
      });
    }

    const requestedQtyByProduct = new Map<number, number>();
    for (const line of lines) {
      const total = (requestedQtyByProduct.get(line.productId) ?? 0) + line.quantity;
      if (!Number.isSafeInteger(total)) {
        return NextResponse.json(
          { error: "Requested quantity is too large" },
          { status: 400 }
        );
      }
      requestedQtyByProduct.set(line.productId, total);
    }

    const orderColumns =
      db.contract.storage.namespaces.public.entries.table.order.columns;
    const orderItemColumns =
      db.contract.storage.namespaces.public.entries.table.orderItem.columns;
    const canStoreDeviceUsed = Object.prototype.hasOwnProperty.call(
      orderColumns,
      "deviceUsed"
    );
    const canStoreSize = Object.prototype.hasOwnProperty.call(
      orderItemColumns,
      "size"
    );

    const createdOrder = await db.transaction(async (tx) => {
      const products = await tx.orm.public.Product.all();
      const productsById = new Map(
        products.map((product) => [Number(product.id), product])
      );
      const quantities = [...requestedQtyByProduct.entries()].sort(
        ([left], [right]) => left - right
      );

      for (const [productId, quantity] of quantities) {
        const product = productsById.get(productId);
        if (!product || !product.isActive) {
          throw new OrderRequestError(
            "A product in your cart is no longer available.",
            409
          );
        }

        const stock = Number(product.stock);
        if (!Number.isSafeInteger(stock) || stock < 0) {
          throw new OrderRequestError(
            "Stock information is unavailable for a product in your cart.",
            409
          );
        }
        if (quantity > stock) {
          throw new OrderRequestError(
            `Not enough stock for ${product.name}. Only ${stock} currently available; update your cart and try again.`,
            409
          );
        }
      }

      const pricedLines = lines.map((line) => {
        const product = productsById.get(line.productId)!;
        const price = Number(product.price);
        if (!Number.isFinite(price) || price < 0) {
          throw new OrderRequestError(
            `The price for ${product.name} is unavailable. Please try again.`,
            409
          );
        }

        return { ...line, price };
      });
      const total = pricedLines.reduce(
        (sum, line) => sum + line.price * line.quantity,
        0
      );

      for (const [productId, quantity] of quantities) {
        const product = productsById.get(productId)!;
        const stock = Number(product.stock);
        const updated = await tx.orm.public.Product.where({
          id: productId,
          stock,
        }).updateAndCount({ stock: stock - quantity });

        if (updated !== 1) {
          throw new OrderRequestError(
            "Stock changed while placing your order. Please refresh your cart and try again.",
            409
          );
        }
      }

      const baseOrderData: OrderCreateInput = {
        customerName,
        customerPhone,
        address,
        paymentMethod,
        status: "Processing",
        total: String(total),
        userId: Number(userId),
      };
      const orderData = canStoreDeviceUsed
        ? ({ ...baseOrderData, deviceUsed } as unknown as OrderCreateInput)
        : baseOrderData;
      const order = await tx.orm.public.Order.create(orderData);

      for (const line of pricedLines) {
        const baseItemData: OrderItemCreateInput = {
          orderId: Number(order.id),
          productId: line.productId,
          quantity: line.quantity,
          price: String(line.price),
        };
        const itemData =
          line.size && canStoreSize
            ? ({
                ...baseItemData,
                size: line.size,
              } as unknown as OrderItemCreateInput)
            : baseItemData;

        await tx.orm.public.OrderItem.create(itemData);
      }

      return { order, total };
    });

    return NextResponse.json(
      {
        id: createdOrder.order.id,
        total: createdOrder.total,
        paymentMethod,
        deviceUsed,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof OrderRequestError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("Failed to create order:", error);
    return NextResponse.json(
      { error: "Unable to place your order right now. Please try again." },
      { status: 500 }
    );
  }
}