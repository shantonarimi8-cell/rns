import { NextRequest, NextResponse } from "next/server";

export type CatalogProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: number;
  category: {
    id: number;
    slug: string;
    name: string;
  };
};

const CATEGORIES: Record<string, { id: number; slug: string; name: string }> = {
  women: { id: 1, slug: "women", name: "Women" },
  men: { id: 2, slug: "men", name: "Men" },
  kids: { id: 3, slug: "kids", name: "Kids" },
  bracelets: { id: 4, slug: "bracelets", name: "Bracelets" },
  watches: { id: 5, slug: "watches", name: "Watches" },
  perfume: { id: 6, slug: "perfume", name: "Perfume" },
  bags: { id: 7, slug: "bags", name: "Bags" },
};

const RAW_PRODUCTS: Array<{
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
}> = [
  // ================= WOMEN (10) =================
  { categorySlug: "women", name: "Floral Kurti", slug: "floral-kurti", description: "Soft cotton kurti with floral print.", price: 1200, stock: 15, imageUrl: "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg" },
  { categorySlug: "women", name: "Cotton Saree", slug: "cotton-saree", description: "Lightweight cotton saree for daily wear.", price: 2200, stock: 10, imageUrl: "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg" },
  { categorySlug: "women", name: "Embroidered Three Piece", slug: "embroidered-three-piece", description: "Graceful three-piece suit with delicate embroidery.", price: 2850, stock: 12, imageUrl: "https://i.pinimg.com/736x/fb/80/f9/fb80f9ea1c8b8981dbc4f80476538f14.jpg" },
  { categorySlug: "women", name: "Linen Tunic Top", slug: "linen-tunic-top", description: "Breathable linen tunic for everyday comfort.", price: 1150, stock: 18, imageUrl: "https://i.pinimg.com/736x/fc/b1/68/fcb1687d5bbe2c51aa70fdfa64937cbe.jpg" },
  { categorySlug: "women", name: "Jamdani Cotton Saree", slug: "jamdani-cotton-saree", description: "Classic woven cotton saree for festive occasions.", price: 3400, stock: 8, imageUrl: "https://i.pinimg.com/1200x/62/15/9b/62159b9f35d72ea4800c85a05ca90def.jpg" },
  { categorySlug: "women", name: "A-Line Printed Kurti", slug: "a-line-printed-kurti", description: "Comfortable A-line kurti with modern motif.", price: 1350, stock: 16, imageUrl: "https://i.pinimg.com/736x/18/af/39/18af39e317615b6c027b2d07162ac7f9.jpg" },
  { categorySlug: "women", name: "Chiffon Dupatta Set", slug: "chiffon-dupatta-set", description: "Soft matching set with flowy chiffon dupatta.", price: 2450, stock: 11, imageUrl: "https://i.pinimg.com/736x/19/8b/0d/198b0dd0e22bc2f0d0571ff7d16f0646.jpg" },
  { categorySlug: "women", name: "Relaxed Palazzo Set", slug: "relaxed-palazzo-set", description: "Easygoing top and palazzo set for daily wear.", price: 1550, stock: 14, imageUrl: "https://i.pinimg.com/736x/7e/3f/20/7e3f20006624e59232e93f9e1509c1fd.jpg" },
  { categorySlug: "women", name: "Pastel Straight Kurti", slug: "pastel-straight-kurti", description: "Minimalist straight-cut cotton kurti.", price: 1100, stock: 20, imageUrl: "https://i.pinimg.com/736x/7e/f0/2d/7ef02dbc731b289fcb51afe8a522d4ab.jpg" },
  { categorySlug: "women", name: "Festive Silk Blend Saree", slug: "festive-silk-blend-saree", description: "Elegant silk-blend saree with subtle border.", price: 3900, stock: 7, imageUrl: "https://i.pinimg.com/736x/de/58/56/de58569e7553554266bbd1e6d7e51f34.jpg" },

  // ================= MEN (10) =================
  { categorySlug: "men", name: "Cotton Panjabi", slug: "cotton-panjabi", description: "Comfortable breathable cotton panjabi for men.", price: 1650, stock: 15, imageUrl: "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg" },
  { categorySlug: "men", name: "Casual Shirt", slug: "casual-shirt", description: "Stylish everyday casual shirt for men.", price: 1350, stock: 20, imageUrl: "https://i.pinimg.com/736x/1f/e9/3f/1fe93fdde9848a33f9dd5504423803e9.jpg" },
  { categorySlug: "men", name: "Classic T-Shirt", slug: "classic-t-shirt", description: "Comfortable cotton t-shirt for men.", price: 850, stock: 20, imageUrl: "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg" },
  { categorySlug: "men", name: "Linen Half Sleeve Shirt", slug: "linen-half-sleeve-shirt", description: "Airy linen shirt ideal for warm days.", price: 1450, stock: 16, imageUrl: "https://i.pinimg.com/736x/9e/02/9b/9e029bc98fe4e4b57378245dd91a5acf.jpg" },
  { categorySlug: "men", name: "Textured Festive Panjabi", slug: "textured-festive-panjabi", description: "Refined panjabi with subtle woven texture.", price: 2150, stock: 12, imageUrl: "https://i.pinimg.com/1200x/03/70/d6/0370d6f12285f95116552c236a9610e5.jpg" },
  { categorySlug: "men", name: "Polo Collar Tee", slug: "polo-collar-tee", description: "Smart casual pique polo t-shirt.", price: 1050, stock: 22, imageUrl: "https://i.pinimg.com/736x/20/65/6e/20656e3a6ed272ddce5f34e7160fee80.jpg" },
  { categorySlug: "men", name: "Oxford Formal Shirt", slug: "oxford-formal-shirt", description: "Crisp button-down shirt for work and events.", price: 1600, stock: 14, imageUrl: "https://i.pinimg.com/1200x/e1/4b/60/e14b60b66e4bfe87e6e3d2bb00226f9e.jpg" },
  { categorySlug: "men", name: "Oversized Street Tee", slug: "oversized-street-tee", description: "Heavyweight cotton tee with relaxed fit.", price: 950, stock: 25, imageUrl: "https://i.pinimg.com/736x/0e/87/d0/0e87d0a36d6da5ee48c6c7762c2485ab.jpg" },
  { categorySlug: "men", name: "Chino Everyday Trousers", slug: "chino-everyday-trousers", description: "Versatile slim-straight cotton chinos.", price: 1750, stock: 15, imageUrl: "https://i.pinimg.com/736x/83/84/64/838464fff79e30512269268fddc413ae.jpg" },
  { categorySlug: "men", name: "Minimalist Kurta Shirt", slug: "minimalist-kurta-shirt", description: "Modern short panjabi style shirt.", price: 1500, stock: 13, imageUrl: "https://i.pinimg.com/736x/03/ae/8d/03ae8d779023c46c00d8977efd169f77.jpg" },

  // ================= KIDS (9) =================
  { categorySlug: "kids", name: "Kids Cotton Shirt", slug: "kids-cotton-shirt", description: "Soft and comfortable cotton shirt for kids.", price: 500, stock: 25, imageUrl: "https://i.pinimg.com/736x/16/f0/f3/16f0f3f5992d83b57040f8fd6f69525d.jpg" },
  { categorySlug: "kids", name: "Kids Denim Shirt", slug: "kids-denim-shirt", description: "Stylish denim shirt for kids.", price: 850, stock: 18, imageUrl: "https://i.pinimg.com/736x/45/72/28/457228b29480130c6e4863cb555685ea.jpg" },
  { categorySlug: "kids", name: "Cute Toddler Outfit", slug: "cute-toddler-outfit", description: "Playful and soft outfit set for toddlers.", price: 680, stock: 22, imageUrl: "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg" },
  { categorySlug: "kids", name: "Kids T-Shirt", slug: "kids-t-shirt", description: "Everyday breathable cotton t-shirt for kids.", price: 450, stock: 30, imageUrl: "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg" },
  { categorySlug: "kids", name: "Baby Frock", slug: "baby-frock", description: "Adorable lightweight frock for little girls.", price: 720, stock: 19, imageUrl: "https://i.pinimg.com/736x/96/2f/6e/962f6e37b25a5676d8bc777816ca926b.jpg" },
  { categorySlug: "kids", name: "Kids Festive Panjabi", slug: "kids-festive-panjabi", description: "Comfortable festive panjabi for kids.", price: 950, stock: 15, imageUrl: "https://i.pinimg.com/736x/f4/bc/5a/f4bc5a08aaafabbff83a8d531531fb50.jpg" },
  { categorySlug: "kids", name: "Kids Denim Shorts Set", slug: "kids-denim-shorts-set", description: "Cool tee and denim shorts combo for kids.", price: 790, stock: 20, imageUrl: "https://i.pinimg.com/736x/01/dd/79/01dd79ae47a519cbc25e41af5eda9dc4.jpg" },
  { categorySlug: "kids", name: "Kids Striped Polo", slug: "kids-striped-polo", description: "Smart striped polo shirt for young boys.", price: 620, stock: 24, imageUrl: "https://i.pinimg.com/736x/99/0a/fb/990afb2bfbedead23cd7c8c142973b32.jpg" },
  { categorySlug: "kids", name: "Kids Hooded Cardigan", slug: "kids-hooded-cardigan", description: "Cozy lightweight cardigan for cool evenings.", price: 990, stock: 14, imageUrl: "https://i.pinimg.com/736x/b4/19/ae/b419aef886e780182d371123acad0fdf.jpg" },

  // ================= BRACELETS (10) =================
  { categorySlug: "bracelets", name: "Silver Chain Bracelet", slug: "silver-chain-bracelet", description: "Elegant silver-tone chain bracelet.", price: 450, stock: 30, imageUrl: "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg" },
  { categorySlug: "bracelets", name: "Beaded Bracelet", slug: "beaded-bracelet", description: "Handmade colorful beaded bracelet.", price: 300, stock: 40, imageUrl: "https://i.pinimg.com/736x/8b/21/69/8b2169446009ba0865f75c15523bab2a.jpg" },
  { categorySlug: "bracelets", name: "Minimalist Gold Cuff", slug: "minimalist-gold-cuff", description: "Sleek open cuff bracelet for everyday wear.", price: 550, stock: 25, imageUrl: "https://i.pinimg.com/736x/96/fe/a7/96fea7b20202c3b38086dd2ad53a3b57.jpg" },
  { categorySlug: "bracelets", name: "Pearl Charm Bracelet", slug: "pearl-charm-bracelet", description: "Delicate chain bracelet with pearl accents.", price: 620, stock: 20, imageUrl: "https://i.pinimg.com/1200x/6d/ed/89/6ded899d4f9a994ff5ef71c36085901f.jpg" },
  { categorySlug: "bracelets", name: "Braided Leather Band", slug: "braided-leather-band", description: "Classic woven strap bracelet for casual style.", price: 480, stock: 28, imageUrl: "https://i.pinimg.com/736x/d7/39/c4/d739c47df500d726cfd47d4555f035b2.jpg" },
  { categorySlug: "bracelets", name: "Layered Link Bracelet", slug: "layered-link-bracelet", description: "Modern interlocking chain link bracelet.", price: 590, stock: 22, imageUrl: "https://i.pinimg.com/736x/34/c5/9a/34c59a29ff2ccc01a6fc769aabc7c9ae.jpg" },
  { categorySlug: "bracelets", name: "Natural Stone Wristband", slug: "natural-stone-wristband", description: "Earthy matte stone bead bracelet.", price: 420, stock: 32, imageUrl: "https://i.pinimg.com/736x/fd/5e/e4/fd5ee4c4dba686574d949b791f5428a1.jpg" },
  { categorySlug: "bracelets", name: "Dainty Heart Bracelet", slug: "dainty-heart-bracelet", description: "Subtle charm bracelet ideal for gifting.", price: 520, stock: 24, imageUrl: "https://i.pinimg.com/1200x/b4/ee/c4/b4eec46a141dde2eee323d4d418152eb.jpg" },
  { categorySlug: "bracelets", name: "Twisted Rope Bangle", slug: "twisted-rope-bangle", description: "Textured metallic bangle with clean finish.", price: 650, stock: 18, imageUrl: "https://i.pinimg.com/736x/06/af/c4/06afc4a29a38a5f04bc4059ebc2f408b.jpg" },
  { categorySlug: "bracelets", name: "Woven Friendship Pack", slug: "woven-friendship-pack", description: "Set of three colorful handwoven bracelets.", price: 350, stock: 35, imageUrl: "https://i.pinimg.com/1200x/f1/48/80/f14880e8859d398101c662df5642e671.jpg" },

  // ================= WATCHES (10) =================
  { categorySlug: "watches", name: "Classic Analog Watch", slug: "classic-analog-watch", description: "Stylish analog watch with leather strap.", price: 2500, stock: 12, imageUrl: "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg" },
  { categorySlug: "watches", name: "Digital Sports Watch", slug: "digital-sports-watch", description: "Water-resistant digital sports watch.", price: 1800, stock: 18, imageUrl: "https://i.pinimg.com/736x/3a/46/5b/3a465ba623293cdd7ab447f5ca04a7c0.jpg" },
  { categorySlug: "watches", name: "Minimalist Mesh Watch", slug: "minimalist-mesh-watch", description: "Slim dial watch with stainless mesh strap.", price: 2750, stock: 14, imageUrl: "https://i.pinimg.com/736x/b0/ac/27/b0ac2722882470b68f7231447c70953b.jpg" },
  { categorySlug: "watches", name: "Chronograph Steel Watch", slug: "chronograph-steel-watch", description: "Bold stainless steel watch with sub-dials.", price: 3600, stock: 10, imageUrl: "https://i.pinimg.com/736x/b9/f4/db/b9f4db3fe25742f45b0a17a6792852e7.jpg" },
  { categorySlug: "watches", name: "Petite Leather Watch", slug: "petite-leather-watch", description: "Delicate everyday watch with soft strap.", price: 2100, stock: 16, imageUrl: "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg" },
  { categorySlug: "watches", name: "Olive Field Watch", slug: "olive-field-watch", description: "Rugged outdoor-inspired watch with canvas band.", price: 2350, stock: 15, imageUrl: "https://i.pinimg.com/736x/5a/33/61/5a336176c671af884a9878d2f81c3cf6.jpg" },
  { categorySlug: "watches", name: "Two-Tone Dress Watch", slug: "two-tone-dress-watch", description: "Refined two-tone metallic timepiece.", price: 3200, stock: 9, imageUrl: "https://i.pinimg.com/736x/7f/73/a3/7f73a39770646bad564dfae2d8451977.jpg" },
  { categorySlug: "watches", name: "LED Fitness Band Watch", slug: "led-fitness-band-watch", description: "Lightweight digital watch for workouts.", price: 1450, stock: 25, imageUrl: "https://i.pinimg.com/1200x/26/4d/fc/264dfccd0695a4e2906f9e594b2219fd.jpg" },
  { categorySlug: "watches", name: "Square Vintage Watch", slug: "square-vintage-watch", description: "Retro rectangular case with classic dial.", price: 2650, stock: 11, imageUrl: "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg" },
  { categorySlug: "watches", name: "Everyday Quartz Watch", slug: "everyday-quartz-watch", description: "Reliable quartz watch for daily wear.", price: 1950, stock: 17, imageUrl: "https://i.pinimg.com/1200x/d1/25/69/d12569b4728c639716829ea0a7ff12ac.jpg" },

  // ================= PERFUME (10) =================
  { categorySlug: "perfume", name: "Ocean Breeze Perfume", slug: "ocean-breeze-perfume", description: "Fresh long-lasting fragrance, 100ml.", price: 1500, stock: 22, imageUrl: "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg" },
  { categorySlug: "perfume", name: "Royal Oud Perfume", slug: "royal-oud-perfume", description: "Rich oud fragrance, 50ml.", price: 2800, stock: 8, imageUrl: "https://i.pinimg.com/736x/c1/03/50/c1035070e4269edbf9096ff1d4a03317.jpg" },
  { categorySlug: "perfume", name: "Amber Woods Eau De Parfum", slug: "amber-woods-eau-de-parfum", description: "Warm woody amber notes for evening wear, 100ml.", price: 2200, stock: 14, imageUrl: "https://i.pinimg.com/1200x/26/f6/44/26f6447c6d8e894ac3e7538c9ba57a40.jpg" },
  { categorySlug: "perfume", name: "Citrus Neroli Mist", slug: "citrus-neroli-mist", description: "Crisp citrus and neroli scent for daytime, 100ml.", price: 1350, stock: 20, imageUrl: "https://i.pinimg.com/736x/eb/65/39/eb653938e6a623200b59b00887ea3757.jpg" },
  { categorySlug: "perfume", name: "Velvet Rose Perfume", slug: "velvet-rose-perfume", description: "Soft floral rose fragrance with musky base, 75ml.", price: 1850, stock: 15, imageUrl: "https://i.pinimg.com/736x/8c/44/73/8c44730787180d7c1e620b805cd96b34.jpg" },
  { categorySlug: "perfume", name: "Midnight Cedar Cologne", slug: "midnight-cedar-cologne", description: "Bold cedarwood and spice fragrance, 100ml.", price: 2400, stock: 12, imageUrl: "https://i.pinimg.com/736x/f8/1d/42/f81d4256d4b2b5a1c78c994bce50c4ee.jpg" },
  { categorySlug: "perfume", name: "Vanilla Musk Body Mist", slug: "vanilla-musk-body-mist", description: "Sweet vanilla and clean musk spray, 150ml.", price: 1100, stock: 26, imageUrl: "https://i.pinimg.com/736x/07/89/16/078916d914935bb1fd12e15fc29c0144.jpg" },
  { categorySlug: "perfume", name: "White Tea Eau Fraiche", slug: "white-tea-eau-fraiche", description: "Calm, airy white tea scent for daily freshness, 100ml.", price: 1600, stock: 18, imageUrl: "https://i.pinimg.com/736x/c2/de/25/c2de258fce7c380b823e184d0355b241.jpg" },
  { categorySlug: "perfume", name: "Saffron Spice Extrait", slug: "saffron-spice-extrait", description: "Deep spiced saffron fragrance for special nights, 50ml.", price: 3100, stock: 7, imageUrl: "https://i.pinimg.com/736x/d5/f3/bb/d5f3bba7885674469401d8df375d834b.jpg" },
  { categorySlug: "perfume", name: "Pocket Travel Perfume Set", slug: "pocket-travel-perfume-set", description: "Compact trio of signature scents for travel.", price: 1750, stock: 19, imageUrl: "https://i.pinimg.com/736x/d4/86/99/d486998293b9c76e08dba265b546e2e3.jpg" },

  // ================= BAGS (10) =================
  { categorySlug: "bags", name: "Canvas Backpack", slug: "canvas-backpack", description: "Spacious canvas backpack for daily use.", price: 1400, stock: 14, imageUrl: "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg" },
  { categorySlug: "bags", name: "Leather Handbag", slug: "leather-handbag", description: "Elegant handbag with multiple pockets.", price: 3200, stock: 7, imageUrl: "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg" },
  { categorySlug: "bags", name: "Everyday Canvas Tote", slug: "everyday-canvas-tote", description: "Sturdy tote bag for groceries, books, and errands.", price: 950, stock: 25, imageUrl: "https://i.pinimg.com/736x/d7/5b/ee/d75bee38b3aef3f697bc634ca4d9639c.jpg" },
  { categorySlug: "bags", name: "Structured Top Handle Bag", slug: "structured-top-handle-bag", description: "Chic structured bag for work and outings.", price: 2650, stock: 11, imageUrl: "https://i.pinimg.com/1200x/19/d9/e0/19d9e023d8aa04378b0a779ac52bad79.jpg" },
  { categorySlug: "bags", name: "Crossbody Sling Bag", slug: "crossbody-sling-bag", description: "Hands-free compact bag for daily essentials.", price: 1150, stock: 20, imageUrl: "https://i.pinimg.com/1200x/4c/6e/ea/4c6eeae9766f306151fe8e284f54b803.jpg" },
  { categorySlug: "bags", name: "Laptop Messenger Bag", slug: "laptop-messenger-bag", description: "Padded compartment bag for laptop and accessories.", price: 2250, stock: 13, imageUrl: "https://i.pinimg.com/736x/cb/1f/74/cb1f7428400c9189881b51ea3abfd78d.jpg" },
  { categorySlug: "bags", name: "Mini Bucket Bag", slug: "mini-bucket-bag", description: "Drawstring bucket bag with stylish silhouette.", price: 1850, stock: 15, imageUrl: "https://i.pinimg.com/1200x/bf/26/b4/bf26b45a3e98d2ea2353f324887b96c4.jpg" },
  { categorySlug: "bags", name: "Weekend Duffle Bag", slug: "weekend-duffle-bag", description: "Roomy travel duffle for short trips.", price: 2950, stock: 9, imageUrl: "https://i.pinimg.com/736x/71/7c/e5/717ce5fc5acee8f5861cf4f9fdf4ab5c.jpg" },
  { categorySlug: "bags", name: "Zipper Pouch Organizer", slug: "zipper-pouch-organizer", description: "Compact pouch for chargers, coins, and small items.", price: 550, stock: 30, imageUrl: "https://i.pinimg.com/736x/9e/28/b7/9e28b75d5c2d5e6471bc58f76e6bcda1.jpg" },
  { categorySlug: "bags", name: "Minimalist Rolltop Pack", slug: "minimalist-rolltop-pack", description: "Sleek commuter backpack with rolltop closure.", price: 2100, stock: 12, imageUrl: "https://i.pinimg.com/736x/e0/2d/a8/e02da855656b3c362a52a280b420402f.jpg" },
];

const CATALOG_PRODUCTS: CatalogProduct[] = RAW_PRODUCTS.map((item, index) => {
  const cat = CATEGORIES[item.categorySlug] ?? {
    id: 0,
    slug: item.categorySlug,
    name: item.categorySlug,
  };

  return {
    id: index + 1,
    name: item.name,
    slug: item.slug,
    description: item.description,
    price: item.price,
    stock: item.stock,
    imageUrl: item.imageUrl,
    isActive: true,
    categoryId: cat.id,
    category: cat,
  };
});

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams
    .get("category")
    ?.trim()
    .toLowerCase();
  const search = request.nextUrl.searchParams
    .get("search")
    ?.trim()
    .toLowerCase();

  let items = CATALOG_PRODUCTS.filter((item) => item.isActive);

  if (category && category !== "all") {
    items = items.filter((item) => item.category.slug.toLowerCase() === category);
  }

  if (search) {
    const normalizedSearch = search === "3 piece" ? "three piece" : search;
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedSearch) ||
        (item.description ?? "").toLowerCase().includes(normalizedSearch) ||
        item.category.slug.toLowerCase().includes(normalizedSearch)
    );
  }

  return NextResponse.json(items);
}