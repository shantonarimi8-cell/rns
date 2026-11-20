import { db } from "../src/prisma/db";

const sampleProducts = [
  // ================= WOMEN (10) =================
  { categorySlug: "women", name: "Floral Kurti", slug: "floral-kurti", description: "Soft cotton kurti with floral print.", price: 1200, stock: 15 },
  { categorySlug: "women", name: "Cotton Saree", slug: "cotton-saree", description: "Lightweight cotton saree for daily wear.", price: 2200, stock: 10 },
  { categorySlug: "women", name: "Embroidered Three Piece", slug: "embroidered-three-piece", description: "Graceful three-piece suit with delicate embroidery.", price: 2850, stock: 12 },
  { categorySlug: "women", name: "Linen Tunic Top", slug: "linen-tunic-top", description: "Breathable linen tunic for everyday comfort.", price: 1150, stock: 18 },
  { categorySlug: "women", name: "Jamdani Cotton Saree", slug: "jamdani-cotton-saree", description: "Classic woven cotton saree for festive occasions.", price: 3400, stock: 8 },
  { categorySlug: "women", name: "A-Line Printed Kurti", slug: "a-line-printed-kurti", description: "Comfortable A-line kurti with modern motif.", price: 1350, stock: 16 },
  { categorySlug: "women", name: "Chiffon Dupatta Set", slug: "chiffon-dupatta-set", description: "Soft matching set with flowy chiffon dupatta.", price: 2450, stock: 11 },
  { categorySlug: "women", name: "Relaxed Palazzo Set", slug: "relaxed-palazzo-set", description: "Easygoing top and palazzo set for daily wear.", price: 1550, stock: 14 },
  { categorySlug: "women", name: "Pastel Straight Kurti", slug: "pastel-straight-kurti", description: "Minimalist straight-cut cotton kurti.", price: 1100, stock: 20 },
  { categorySlug: "women", name: "Festive Silk Blend Saree", slug: "festive-silk-blend-saree", description: "Elegant silk-blend saree with subtle border.", price: 3900, stock: 7 },

  // ================= MEN (10) =================
  { categorySlug: "men", name: "Cotton Panjabi", slug: "cotton-panjabi", description: "Comfortable breathable cotton panjabi for men.", price: 1650, stock: 15 },
  { categorySlug: "men", name: "Casual Shirt", slug: "casual-shirt", description: "Stylish everyday casual shirt for men.", price: 1350, stock: 20 },
  { categorySlug: "men", name: "Classic T-Shirt", slug: "classic-t-shirt", description: "Comfortable cotton t-shirt for men.", price: 850, stock: 20 },
  { categorySlug: "men", name: "Linen Half Sleeve Shirt", slug: "linen-half-sleeve-shirt", description: "Airy linen shirt ideal for warm days.", price: 1450, stock: 16 },
  { categorySlug: "men", name: "Textured Festive Panjabi", slug: "textured-festive-panjabi", description: "Refined panjabi with subtle woven texture.", price: 2150, stock: 12 },
  { categorySlug: "men", name: "Polo Collar Tee", slug: "polo-collar-tee", description: "Smart casual pique polo t-shirt.", price: 1050, stock: 22 },
  { categorySlug: "men", name: "Oxford Formal Shirt", slug: "oxford-formal-shirt", description: "Crisp button-down shirt for work and events.", price: 1600, stock: 14 },
  { categorySlug: "men", name: "Oversized Street Tee", slug: "oversized-street-tee", description: "Heavyweight cotton tee with relaxed fit.", price: 950, stock: 25 },
  { categorySlug: "men", name: "Chino Everyday Trousers", slug: "chino-everyday-trousers", description: "Versatile slim-straight cotton chinos.", price: 1750, stock: 15 },
  { categorySlug: "men", name: "Minimalist Kurta Shirt", slug: "minimalist-kurta-shirt", description: "Modern short panjabi style shirt.", price: 1500, stock: 13 },

  // ================= KIDS (10) =================
  { categorySlug: "kids", name: "Kids Cotton Shirt", slug: "kids-cotton-shirt", description: "Soft and comfortable cotton shirt for kids.", price: 500, stock: 25 },
  { categorySlug: "kids", name: "Kids Denim Shirt", slug: "kids-denim-shirt", description: "Stylish denim shirt for kids.", price: 850, stock: 18 },
  { categorySlug: "kids", name: "Cute Toddler Outfit", slug: "cute-toddler-outfit", description: "Playful and soft outfit set for toddlers.", price: 680, stock: 22 },
  { categorySlug: "kids", name: "Kids T-Shirt", slug: "kids-t-shirt", description: "Everyday breathable cotton t-shirt for kids.", price: 450, stock: 30 },
  { categorySlug: "kids", name: "Baby Frock", slug: "baby-frock", description: "Adorable lightweight frock for little girls.", price: 720, stock: 19 },
  { categorySlug: "kids", name: "Kids Festive Panjabi", slug: "kids-festive-panjabi", description: "Comfortable festive panjabi for kids.", price: 950, stock: 15 },
  { categorySlug: "kids", name: "Kids Denim Shorts Set", slug: "kids-denim-shorts-set", description: "Cool tee and denim shorts combo for kids.", price: 790, stock: 20 },
  { categorySlug: "kids", name: "Kids Striped Polo", slug: "kids-striped-polo", description: "Smart striped polo shirt for young boys.", price: 620, stock: 24 },
  { categorySlug: "kids", name: "Kids Hooded Cardigan", slug: "kids-hooded-cardigan", description: "Cozy lightweight cardigan for cool evenings.", price: 990, stock: 14 },

  // ================= BRACELETS (10) =================
  { categorySlug: "bracelets", name: "Silver Chain Bracelet", slug: "silver-chain-bracelet", description: "Elegant silver-tone chain bracelet.", price: 450, stock: 30 },
  { categorySlug: "bracelets", name: "Beaded Bracelet", slug: "beaded-bracelet", description: "Handmade colorful beaded bracelet.", price: 300, stock: 40 },
  { categorySlug: "bracelets", name: "Minimalist Gold Cuff", slug: "minimalist-gold-cuff", description: "Sleek open cuff bracelet for everyday wear.", price: 550, stock: 25 },
  { categorySlug: "bracelets", name: "Pearl Charm Bracelet", slug: "pearl-charm-bracelet", description: "Delicate chain bracelet with pearl accents.", price: 620, stock: 20 },
  { categorySlug: "bracelets", name: "Braided Leather Band", slug: "braided-leather-band", description: "Classic woven strap bracelet for casual style.", price: 480, stock: 28 },
  { categorySlug: "bracelets", name: "Layered Link Bracelet", slug: "layered-link-bracelet", description: "Modern interlocking chain link bracelet.", price: 590, stock: 22 },
  { categorySlug: "bracelets", name: "Natural Stone Wristband", slug: "natural-stone-wristband", description: "Earthy matte stone bead bracelet.", price: 420, stock: 32 },
  { categorySlug: "bracelets", name: "Dainty Heart Bracelet", slug: "dainty-heart-bracelet", description: "Subtle charm bracelet ideal for gifting.", price: 520, stock: 24 },
  { categorySlug: "bracelets", name: "Twisted Rope Bangle", slug: "twisted-rope-bangle", description: "Textured metallic bangle with clean finish.", price: 650, stock: 18 },
  { categorySlug: "bracelets", name: "Woven Friendship Pack", slug: "woven-friendship-pack", description: "Set of three colorful handwoven bracelets.", price: 350, stock: 35 },

  // ================= WATCHES (10) =================
  { categorySlug: "watches", name: "Classic Analog Watch", slug: "classic-analog-watch", description: "Stylish analog watch with leather strap.", price: 2500, stock: 12 },
  { categorySlug: "watches", name: "Digital Sports Watch", slug: "digital-sports-watch", description: "Water-resistant digital sports watch.", price: 1800, stock: 18 },
  { categorySlug: "watches", name: "Minimalist Mesh Watch", slug: "minimalist-mesh-watch", description: "Slim dial watch with stainless mesh strap.", price: 2750, stock: 14 },
  { categorySlug: "watches", name: "Chronograph Steel Watch", slug: "chronograph-steel-watch", description: "Bold stainless steel watch with sub-dials.", price: 3600, stock: 10 },
  { categorySlug: "watches", name: "Petite Leather Watch", slug: "petite-leather-watch", description: "Delicate everyday watch with soft strap.", price: 2100, stock: 16 },
  { categorySlug: "watches", name: "Olive Field Watch", slug: "olive-field-watch", description: "Rugged outdoor-inspired watch with canvas band.", price: 2350, stock: 15 },
  { categorySlug: "watches", name: "Two-Tone Dress Watch", slug: "two-tone-dress-watch", description: "Refined two-tone metallic timepiece.", price: 3200, stock: 9 },
  { categorySlug: "watches", name: "LED Fitness Band Watch", slug: "led-fitness-band-watch", description: "Lightweight digital watch for workouts.", price: 1450, stock: 25 },
  { categorySlug: "watches", name: "Square Vintage Watch", slug: "square-vintage-watch", description: "Retro rectangular case with classic dial.", price: 2650, stock: 11 },
  { categorySlug: "watches", name: "Everyday Quartz Watch", slug: "everyday-quartz-watch", description: "Reliable quartz watch for daily wear.", price: 1950, stock: 17 },

  // ================= PERFUME (10) =================
  { categorySlug: "perfume", name: "Ocean Breeze Perfume", slug: "ocean-breeze-perfume", description: "Fresh long-lasting fragrance, 100ml.", price: 1500, stock: 22 },
  { categorySlug: "perfume", name: "Royal Oud Perfume", slug: "royal-oud-perfume", description: "Rich oud fragrance, 50ml.", price: 2800, stock: 8 },
  { categorySlug: "perfume", name: "Amber Woods Eau De Parfum", slug: "amber-woods-eau-de-parfum", description: "Warm woody amber notes for evening wear, 100ml.", price: 2200, stock: 14 },
  { categorySlug: "perfume", name: "Citrus Neroli Mist", slug: "citrus-neroli-mist", description: "Crisp citrus and neroli scent for daytime, 100ml.", price: 1350, stock: 20 },
  { categorySlug: "perfume", name: "Velvet Rose Perfume", slug: "velvet-rose-perfume", description: "Soft floral rose fragrance with musky base, 75ml.", price: 1850, stock: 15 },
  { categorySlug: "perfume", name: "Midnight Cedar Cologne", slug: "midnight-cedar-cologne", description: "Bold cedarwood and spice fragrance, 100ml.", price: 2400, stock: 12 },
  { categorySlug: "perfume", name: "Vanilla Musk Body Mist", slug: "vanilla-musk-body-mist", description: "Sweet vanilla and clean musk spray, 150ml.", price: 1100, stock: 26 },
  { categorySlug: "perfume", name: "White Tea Eau Fraiche", slug: "white-tea-eau-fraiche", description: "Calm, airy white tea scent for daily freshness, 100ml.", price: 1600, stock: 18 },
  { categorySlug: "perfume", name: "Saffron Spice Extrait", slug: "saffron-spice-extrait", description: "Deep spiced saffron fragrance for special nights, 50ml.", price: 3100, stock: 7 },
  { categorySlug: "perfume", name: "Pocket Travel Perfume Set", slug: "pocket-travel-perfume-set", description: "Compact trio of signature scents for travel.", price: 1750, stock: 19 },

  // ================= BAGS (10) =================
  { categorySlug: "bags", name: "Canvas Backpack", slug: "canvas-backpack", description: "Spacious canvas backpack for daily use.", price: 1400, stock: 14 },
  { categorySlug: "bags", name: "Leather Handbag", slug: "leather-handbag", description: "Elegant handbag with multiple pockets.", price: 3200, stock: 7 },
  { categorySlug: "bags", name: "Everyday Canvas Tote", slug: "everyday-canvas-tote", description: "Sturdy tote bag for groceries, books, and errands.", price: 950, stock: 25 },
  { categorySlug: "bags", name: "Structured Top Handle Bag", slug: "structured-top-handle-bag", description: "Chic structured bag for work and outings.", price: 2650, stock: 11 },
  { categorySlug: "bags", name: "Crossbody Sling Bag", slug: "crossbody-sling-bag", description: "Hands-free compact bag for daily essentials.", price: 1150, stock: 20 },
  { categorySlug: "bags", name: "Laptop Messenger Bag", slug: "laptop-messenger-bag", description: "Padded compartment bag for laptop and accessories.", price: 2250, stock: 13 },
  { categorySlug: "bags", name: "Mini Bucket Bag", slug: "mini-bucket-bag", description: "Drawstring bucket bag with stylish silhouette.", price: 1850, stock: 15 },
  { categorySlug: "bags", name: "Weekend Duffle Bag", slug: "weekend-duffle-bag", description: "Roomy travel duffle for short trips.", price: 2950, stock: 9 },
  { categorySlug: "bags", name: "Zipper Pouch Organizer", slug: "zipper-pouch-organizer", description: "Compact pouch for chargers, coins, and small items.", price: 550, stock: 30 },
  { categorySlug: "bags", name: "Minimalist Rolltop Pack", slug: "minimalist-rolltop-pack", description: "Sleek commuter backpack with rolltop closure.", price: 2100, stock: 12 },
];

async function main() {
  const categories = await db.orm.public.Category.all();
  const existingProducts = await db.orm.public.Product.all();
  const existingSlugs = existingProducts.map((p: any) => p.slug);

  for (const item of sampleProducts) {
    if (existingSlugs.includes(item.slug)) {
      console.log(`Skipped (already exists): ${item.name}`);
      continue;
    }

    const category = categories.find((c: any) => c.slug === item.categorySlug);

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
      imageUrl: null,
      isActive: true,
      categoryId: category.id,
    });

    console.log(`Added: ${item.name}`);
  }

  console.log("Done!");
}

main();