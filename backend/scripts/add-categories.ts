import { db } from "../src/prisma/db";

const newCategories = [
  { name: "Women", slug: "women", description: "Women's fashion and lifestyle products" },
  { name: "Kids", slug: "kids", description: "Kids' clothing and accessories" },
  { name: "Bracelets", slug: "bracelets", description: "Bracelets and jewellery" },
  { name: "Watches", slug: "watches", description: "Watches for men and women" },
  { name: "Perfume", slug: "perfume", description: "Perfumes and fragrances" },
  { name: "Bags", slug: "bags", description: "Bags and backpacks" },
];

async function main() {
  const existing = await db.orm.public.Category.all();
  const existingSlugs = existing.map((c) => c.slug);

  for (const cat of newCategories) {
    if (existingSlugs.includes(cat.slug)) {
      console.log(`Skipped (already exists): ${cat.name}`);
      continue;
    }

    await db.orm.public.Category.create(cat);
    console.log(`Added: ${cat.name}`);
  }

  console.log("Done!");
}

main();