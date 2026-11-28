import { db } from "../src/prisma/db";

const sampleProducts = [
  { categorySlug: "women", name: "Floral Kurti", slug: "floral-kurti", description: "Soft cotton kurti with floral print.", price: 1200, stock: 15 },
  { categorySlug: "women", name: "Cotton Saree", slug: "cotton-saree", description: "Lightweight cotton saree for daily wear.", price: 2200, stock: 10 },
  { categorySlug: "kids", name: "Kids Cotton T-Shirt", slug: "kids-cotton-t-shirt", description: "Soft and comfortable t-shirt for kids.", price: 500, stock: 25 },
  { categorySlug: "kids", name: "Kids Denim Shorts", slug: "kids-denim-shorts", description: "Durable denim shorts for kids.", price: 650, stock: 20 },
  { categorySlug: "bracelets", name: "Silver Chain Bracelet", slug: "silver-chain-bracelet", description: "Elegant silver-tone chain bracelet.", price: 450, stock: 30 },
  { categorySlug: "bracelets", name: "Beaded Bracelet", slug: "beaded-bracelet", description: "Handmade colorful beaded bracelet.", price: 300, stock: 40 },
  { categorySlug: "watches", name: "Classic Analog Watch", slug: "classic-analog-watch", description: "Stylish analog watch with leather strap.", price: 2500, stock: 12 },
  { categorySlug: "watches", name: "Digital Sports Watch", slug: "digital-sports-watch", description: "Water-resistant digital sports watch.", price: 1800, stock: 18 },
  { categorySlug: "perfume", name: "Ocean Breeze Perfume", slug: "ocean-breeze-perfume", description: "Fresh long-lasting fragrance, 100ml.", price: 1500, stock: 22 },
  { categorySlug: "perfume", name: "Royal Oud Perfume", slug: "royal-oud-perfume", description: "Rich oud fragrance, 50ml.", price: 2800, stock: 8 },
  { categorySlug: "bags", name: "Canvas Backpack", slug: "canvas-backpack", description: "Spacious canvas backpack for daily use.", price: 1400, stock: 14 },
  { categorySlug: "bags", name: "Leather Handbag", slug: "leather-handbag", description: "Elegant handbag with multiple pockets.", price: 3200, stock: 7 },
];

async function main() {
  const categories = await db.orm.public.Category.all();
  const existingProducts = await db.orm.public.Product.all();
  const existingSlugs = existingProducts.map((p) => p.slug);

  for (const item of sampleProducts) {
    if (existingSlugs.includes(item.slug)) {
      console.log(`Skipped (already exists): ${item.name}`);
      continue;
    }

    const category = categories.find((c) => c.slug === item.categorySlug);

    if (!category) {
      console.log(`Category not found: ${item.categorySlug}`);
      continue;
    }

    await db.orm.public.Product.create({
      name: item.name,
      slug: item.slug,
      description: item.description,
      price: String(item.price),
      stock: item.stock,
      isActive: true,
      categoryId: category.id,
    });

    console.log(`Added: ${item.name}`);
  }

  console.log("Done!");
}

main();