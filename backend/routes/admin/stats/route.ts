import { NextResponse } from "../../../lib/next-compat";
import { db } from "../../../src/prisma/db";
import { getAdminUser } from "../../../lib/admin";

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [products, orders, users] = await Promise.all([
      db.orm.public.Product.all(),
      db.orm.public.Order.all(),
      db.orm.public.User.all(),
    ]);

    const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);

    return NextResponse.json({
      productCount: products.length,
      orderCount: orders.length,
      userCount: users.length,
      revenue,
    });
  } catch (error) {
    console.error("Failed to load admin stats:", error);

    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }
}