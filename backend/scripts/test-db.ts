
import { db } from "../src/prisma/db";

async function main() {
  try {
    const [users, categories, products, orders, orderItems, wishlists] =
      await Promise.all([
        db.orm.public.User.all(),
        db.orm.public.Category.all(),
        db.orm.public.Product.all(),
        db.orm.public.Order.all(),
        db.orm.public.OrderItem.all(),
        db.orm.public.Wishlist.all(),
      ]);

    console.log("\n========== RNS DATABASE REPORT ==========\n");

    console.log("Users:", users.length);
    console.log("Categories:", categories.length);
    console.log("Products:", products.length);
    console.log("Orders:", orders.length);
    console.log("Order Items:", orderItems.length);
    console.log("Wishlist Items:", wishlists.length);

    console.log("\n========== CATEGORY LIST ==========\n");
    console.log(categories.map((c) => c.name));

    console.log("\n========== PRODUCT SUMMARY ==========\n");
    console.log(
      products.map((p) => ({
        id: p.id,
        name: p.name,
        price: String(p.price),
        stock: p.stock,
        active: p.isActive,
      }))
    );

    console.log("\n========== ORDER SUMMARY ==========\n");
    console.log(
      orders.map((o) => ({
        id: o.id,
        customer: o.customerName,
        total: String(o.total),
        status: o.status,
      }))
    );

    console.log("\nDatabase inspection completed!");
  } catch (error) {
    console.error("Database inspection failed:", error);
  }
}

main();
