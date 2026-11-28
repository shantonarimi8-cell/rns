import { db } from "../src/prisma/db";

async function main() {
  const category = await db.orm.public.Category.create({
    name: "Men",
    slug: "men",
    description: "Men's fashion and lifestyle products",
  });

  const product = await db.orm.public.Product.create({
    name: "Classic T-Shirt",
    slug: "classic-t-shirt",
    description: "Comfortable cotton t-shirt for everyday wear.",
    price: "850",
    stock: 20,
    imageUrl: null,
    isActive: true,
    categoryId: category.id,
  });

  console.log("Category created:");
  console.log(category);

  console.log("Product created:");
  console.log(product);
}

main();