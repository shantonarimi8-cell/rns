"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Footer from "./components/Footer";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId?: number;
  category?: {
    slug?: string;
    name?: string;
  };
};

const HERO_BANNER = {
  eyebrow: "RNS ATELIER - MEN, WOMEN & KIDS CLOTHING",
  title: "Crafted wardrobes for\nevery generation.",
  description:
    "RNS brings together refined everyday wear and festive essentials across Men, Women, and Kids - from breathable panjabis, shirts, sarees, and kurtis to age-sized kids outfits.",
  image:
    "https://i.pinimg.com/1200x/08/16/e3/0816e347fb1ea49dc611edb6db05a01e.jpg",
};

const categories = [
  {
    name: "Men",
    subtitle: "Panjabi & shirt",
    slug: "men",
    image:
      "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg",
  },
  {
    name: "Women",
    subtitle: "Kurti & saree",
    slug: "women",
    image:
      "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg",
  },
  {
    name: "Kids",
    subtitle: "Denim shorts & tees",
    slug: "kids",
    image:
      "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg",
  },
  {
    name: "Bracelets",
    subtitle: "Elegant details",
    slug: "bracelets",
    image:
      "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg",
  },
  {
    name: "Watches",
    subtitle: "Digital pieces",
    slug: "watches",
    image:
      "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg",
  },
  {
    name: "Perfume",
    subtitle: "Luxury scents",
    slug: "perfume",
    image:
      "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg",
  },
  {
    name: "Bags",
    subtitle: "Handbags & backpacks",
    slug: "bags",
    image:
      "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
  },
];

const NAME_IMAGE_MAP: Record<string, string> = {
  "floral kurti":
    "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg",
  "cotton saree":
    "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg",
  "embroidered three piece":
    "https://i.pinimg.com/736x/fb/80/f9/fb80f9ea1c8b8981dbc4f80476538f14.jpg",
  "linen tunic top":
    "https://i.pinimg.com/736x/fc/b1/68/fcb1687d5bbe2c51aa70fdfa64937cbe.jpg",
  "jamdani cotton saree":
    "https://i.pinimg.com/1200x/62/15/9b/62159b9f35d72ea4800c85a05ca90def.jpg",
  "a-line printed kurti":
    "https://i.pinimg.com/736x/18/af/39/18af39e317615b6c027b2d07162ac7f9.jpg",
  "chiffon dupatta set":
    "https://i.pinimg.com/736x/19/8b/0d/198b0dd0e22bc2f0d0571ff7d16f0646.jpg",
  "relaxed palazzo set":
    "https://i.pinimg.com/736x/7e/3f/20/7e3f20006624e59232e93f9e1509c1fd.jpg",
  "pastel straight kurti":
    "https://i.pinimg.com/736x/7e/f0/2d/7ef02dbc731b289fcb51afe8a522d4ab.jpg",
  "festive silk blend saree":
    "https://i.pinimg.com/736x/de/58/56/de58569e7553554266bbd1e6d7e51f34.jpg",

  "cotton panjabi":
    "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg",
  "casual shirt":
    "https://i.pinimg.com/736x/1f/e9/3f/1fe93fdde9848a33f9dd5504423803e9.jpg",
  "classic t-shirt":
    "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg",
  "men classic t-shirt":
    "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg",
  "linen half sleeve shirt":
    "https://i.pinimg.com/736x/9e/02/9b/9e029bc98fe4e4b57378245dd91a5acf.jpg",
  "textured festive panjabi":
    "https://i.pinimg.com/1200x/03/70/d6/0370d6f12285f95116552c236a9610e5.jpg",
  "polo collar tee":
    "https://i.pinimg.com/736x/20/65/6e/20656e3a6ed272ddce5f34e7160fee80.jpg",
  "oxford formal shirt":
    "https://i.pinimg.com/1200x/e1/4b/60/e14b60b66e4bfe87e6e3d2bb00226f9e.jpg",
  "oversized street tee":
    "https://i.pinimg.com/736x/0e/87/d0/0e87d0a36d6da5ee48c6c7762c2485ab.jpg",
  "chino everyday trousers":
    "https://i.pinimg.com/736x/83/84/64/838464fff79e30512269268fddc413ae.jpg",
  "minimalist kurta shirt":
    "https://i.pinimg.com/736x/03/ae/8d/03ae8d779023c46c00d8977efd169f77.jpg",

  "kids cotton shirt":
    "https://i.pinimg.com/736x/16/f0/f3/16f0f3f5992d83b57040f8fd6f69525d.jpg",
  "kids denim shirt":
    "https://i.pinimg.com/736x/45/72/28/457228b29480130c6e4863cb555685ea.jpg",
  "cute toddler outfit":
    "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg",
  "kids t-shirt":
    "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg",
  "kids t shirt":
    "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg",
  "baby frock":
    "https://i.pinimg.com/736x/96/2f/6e/962f6e37b25a5676d8bc777816ca926b.jpg",
  "kids festive panjabi":
    "https://i.pinimg.com/736x/f4/bc/5a/f4bc5a08aaafabbff83a8d531531fb50.jpg",
  "kids denim shorts set":
    "https://i.pinimg.com/736x/01/dd/79/01dd79ae47a519cbc25e41af5eda9dc4.jpg",
  "kids striped polo":
    "https://i.pinimg.com/736x/99/0a/fb/990afb2bfbedead23cd7c8c142973b32.jpg",
  "kids hooded cardigan":
    "https://i.pinimg.com/736x/b4/19/ae/b419aef886e780182d371123acad0fdf.jpg",

  "silver chain bracelet":
    "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg",
  "beaded bracelet":
    "https://i.pinimg.com/736x/8b/21/69/8b2169446009ba0865f75c15523bab2a.jpg",
  "minimalist gold cuff":
    "https://i.pinimg.com/736x/96/fe/a7/96fea7b20202c3b38086dd2ad53a3b57.jpg",
  "pearl charm bracelet":
    "https://i.pinimg.com/1200x/6d/ed/89/6ded899d4f9a994ff5ef71c36085901f.jpg",
  "braided leather band":
    "https://i.pinimg.com/736x/d7/39/c4/d739c47df500d726cfd47d4555f035b2.jpg",
  "layered link bracelet":
    "https://i.pinimg.com/736x/34/c5/9a/34c59a29ff2ccc01a6fc769aabc7c9ae.jpg",
  "natural stone wristband":
    "https://i.pinimg.com/736x/fd/5e/e4/fd5ee4c4dba686574d949b791f5428a1.jpg",
  "dainty heart bracelet":
    "https://i.pinimg.com/1200x/b4/ee/c4/b4eec46a141dde2eee323d4d418152eb.jpg",
  "twisted rope bangle":
    "https://i.pinimg.com/736x/06/af/c4/06afc4a29a38a5f04bc4059ebc2f408b.jpg",
  "woven friendship pack":
    "https://i.pinimg.com/1200x/f1/48/80/f14880e8859d398101c662df5642e671.jpg",

  "classic analog watch":
    "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg",
  "digital sports watch":
    "https://i.pinimg.com/736x/3a/46/5b/3a465ba623293cdd7ab447f5ca04a7c0.jpg",
  "minimalist mesh watch":
    "https://i.pinimg.com/736x/b0/ac/27/b0ac2722882470b68f7231447c70953b.jpg",
  "chronograph steel watch":
    "https://i.pinimg.com/736x/b9/f4/db/b9f4db3fe25742f45b0a17a6792852e7.jpg",
  "petite leather watch":
    "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
  "olive field watch":
    "https://i.pinimg.com/736x/5a/33/61/5a336176c671af884a9878d2f81c3cf6.jpg",
  "two-tone dress watch":
    "https://i.pinimg.com/736x/7f/73/a3/7f73a39770646bad564dfae2d8451977.jpg",
  "led fitness band watch":
    "https://i.pinimg.com/1200x/26/4d/fc/264dfccd0695a4e2906f9e594b2219fd.jpg",
  "square vintage watch":
    "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
  "everyday quartz watch":
    "https://i.pinimg.com/1200x/d1/25/69/d12569b4728c639716829ea0a7ff12ac.jpg",

  "ocean breeze perfume":
    "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg",
  "royal oud perfume":
    "https://i.pinimg.com/736x/c1/03/50/c1035070e4269edbf9096ff1d4a03317.jpg",
  "amber woods eau de parfum":
    "https://i.pinimg.com/1200x/26/f6/44/26f6447c6d8e894ac3e7538c9ba57a40.jpg",
  "citrus neroli mist":
    "https://i.pinimg.com/736x/eb/65/39/eb653938e6a623200b59b00887ea3757.jpg",
  "velvet rose perfume":
    "https://i.pinimg.com/736x/8c/44/73/8c44730787180d7c1e620b805cd96b34.jpg",
  "midnight cedar cologne":
    "https://i.pinimg.com/736x/f8/1d/42/f81d4256d4b2b5a1c78c994bce50c4ee.jpg",
  "vanilla musk body mist":
    "https://i.pinimg.com/736x/07/89/16/078916d914935bb1fd12e15fc29c0144.jpg",
  "white tea eau fraiche":
    "https://i.pinimg.com/736x/c2/de/25/c2de258fce7c380b823e184d0355b241.jpg",
  "saffron spice extrait":
    "https://i.pinimg.com/736x/d5/f3/bb/d5f3bba7885674469401d8df375d834b.jpg",
  "pocket travel perfume set":
    "https://i.pinimg.com/736x/d4/86/99/d486998293b9c76e08dba265b546e2e3.jpg",

  "canvas backpack":
    "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg",
  "leather handbag":
    "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
  "everyday canvas tote":
    "https://i.pinimg.com/736x/d7/5b/ee/d75bee38b3aef3f697bc634ca4d9639c.jpg",
  "structured top handle bag":
    "https://i.pinimg.com/1200x/19/d9/e0/19d9e023d8aa04378b0a779ac52bad79.jpg",
  "crossbody sling bag":
    "https://i.pinimg.com/1200x/4c/6e/ea/4c6eeae9766f306151fe8e284f54b803.jpg",
  "laptop messenger bag":
    "https://i.pinimg.com/736x/cb/1f/74/cb1f7428400c9189881b51ea3abfd78d.jpg",
  "mini bucket bag":
    "https://i.pinimg.com/1200x/bf/26/b4/bf26b45a3e98d2ea2353f324887b96c4.jpg",
  "weekend duffle bag":
    "https://i.pinimg.com/736x/71/7c/e5/717ce5fc5acee8f5861cf4f9fdf4ab5c.jpg",
  "zipper pouch organizer":
    "https://i.pinimg.com/736x/9e/28/b7/9e28b75d5c2d5e6471bc58f76e6bcda1.jpg",
  "minimalist rolltop pack":
    "https://i.pinimg.com/736x/e0/2d/a8/e02da855656b3c362a52a280b420402f.jpg",
};

const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  women: "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg",
  men: "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg",
  kids: "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg",
  bracelets: "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg",
  watches: "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg",
  perfume: "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg",
  bags: "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
};

function getProductImage(name: string, customImageUrl: string | null, slug?: string) {
  const lower = name.toLowerCase().trim().replace(/\s+/g, " ");
  if (NAME_IMAGE_MAP[lower]) {
    return NAME_IMAGE_MAP[lower];
  }
  if (customImageUrl && customImageUrl.trim().length > 0) {
    return customImageUrl.trim();
  }
  if (lower.includes("saree")) {
    return "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg";
  }
  if (lower.includes("kurti") || lower.includes("dress") || lower.includes("frock")) {
    return "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg";
  }
  if (lower.includes("panjabi")) {
    return "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg";
  }
  if (lower.includes("shirt") || lower.includes("t-shirt") || lower.includes("tee")) {
    return "https://i.pinimg.com/1200x/e1/4b/60/e14b60b66e4bfe87e6e3d2bb00226f9e.jpg";
  }
  if (lower.includes("watch")) {
    return "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg";
  }
  if (lower.includes("perfume") || lower.includes("oud") || lower.includes("mist")) {
    return "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg";
  }
  if (lower.includes("bracelet") || lower.includes("bangle") || lower.includes("cuff")) {
    return "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg";
  }
  if (lower.includes("backpack")) {
    return "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg";
  }
  if (lower.includes("handbag") || lower.includes("bag") || lower.includes("tote")) {
    return "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg";
  }
  if (slug && CATEGORY_FALLBACK_IMAGE[slug.toLowerCase()]) {
    return CATEGORY_FALLBACK_IMAGE[slug.toLowerCase()];
  }
  return "https://i.pinimg.com/736x/38/8b/a8/388ba8cdd136eb04057fe5c4af9ef1a1.jpg";
}

function getEnglishSubtitle(product: Product, categorySlug: string): string {
  const cleanDesc = (product.description || "").replace(/[^\x20-\x7E]/g, "").trim();
  if (cleanDesc.length >= 6) {
    return cleanDesc;
  }

  const lowerName = product.name.toLowerCase();
  if (lowerName.includes("saree")) return "Graceful woven saree for everyday and festive wear.";
  if (lowerName.includes("kurti") || lowerName.includes("dress")) {
    return "Tailored women's dress crafted for effortless comfort.";
  }
  if (lowerName.includes("panjabi")) return "Breathable men's panjabi with refined classic styling.";
  if (lowerName.includes("shirt")) return "Crisp everyday shirt designed for smart casual wear.";
  if (lowerName.includes("handbag")) return "Structured handbag for daily essentials and outings.";
  if (lowerName.includes("backpack")) return "Durable everyday backpack with practical storage.";
  if (categorySlug === "kids") return "Soft, comfortable kids outfit made for active days.";
  if (categorySlug === "watches") return "Timeless wristwatch built for daily reliability.";
  if (categorySlug === "bracelets") return "Minimalist bracelet to elevate everyday style.";
  if (categorySlug === "perfume") return "Long-lasting signature fragrance for day and evening.";
  return "Curated RNS quality piece for everyday wear.";
}

function detectCategorySlug(product: Product): string {
  const rawSlug = (product.category?.slug || product.category?.name || "")
    .toLowerCase()
    .trim();
  if (["men", "women", "kids", "bracelets", "watches", "perfume", "bags"].includes(rawSlug)) {
    return rawSlug;
  }

  const lower = product.name.toLowerCase();
  if (lower.includes("saree") || lower.includes("kurti") || lower.includes("three piece") || lower.includes("palazzo") || lower.includes("dupatta")) {
    return "women";
  }
  if (lower.includes("panjabi") || lower.includes("polo") || lower.includes("chino") || lower.includes("oxford")) {
    return "men";
  }
  if (lower.includes("kids") || lower.includes("toddler") || lower.includes("baby") || lower.includes("frock")) {
    return "kids";
  }
  if (lower.includes("bracelet") || lower.includes("bangle") || lower.includes("cuff") || lower.includes("wristband")) {
    return "bracelets";
  }
  if (lower.includes("watch")) {
    return "watches";
  }
  if (lower.includes("perfume") || lower.includes("oud") || lower.includes("mist") || lower.includes("cologne") || lower.includes("extrait")) {
    return "perfume";
  }
  if (lower.includes("bag") || lower.includes("backpack") || lower.includes("tote") || lower.includes("duffle") || lower.includes("pouch")) {
    return "bags";
  }
  return "general";
}

function pickBalancedLatestArrivals(items: Product[]): Product[] {
  if (items.length === 0) return [];

  const grouped: Record<string, Product[]> = {
    men: [],
    women: [],
    kids: [],
    bags: [],
    watches: [],
    bracelets: [],
    perfume: [],
    general: [],
  };

  for (const item of items) {
    const slug = detectCategorySlug(item);
    if (!grouped[slug]) grouped[slug] = [];
    grouped[slug].push(item);
  }

  const pickedIds = new Set<number>();
  const selected: Product[] = [];

  const takeMatching = (pool: Product[], predicates: Array<(p: Product) => boolean>, count: number) => {
    for (const pred of predicates) {
      if (selected.length >= 8) return;
      const found = pool.find((p) => !pickedIds.has(p.id) && pred(p));
      if (found) {
        pickedIds.add(found.id);
        selected.push(found);
        if (selected.filter((s) => pool.some((x) => x.id === s.id)).length >= count) {
          return;
        }
      }
    }
    for (const p of pool) {
      if (selected.length >= 8) return;
      if (!pickedIds.has(p.id)) {
        pickedIds.add(p.id);
        selected.push(p);
      }
    }
  };

  // 1) Men: 2 products
  takeMatching(
    grouped.men,
    [
      (p) => p.name.toLowerCase().includes("panjabi"),
      (p) => p.name.toLowerCase().includes("shirt") || p.name.toLowerCase().includes("tee"),
    ],
    2
  );

  // 2) Women: 2 products (Saree & Dress/Kurti)
  takeMatching(
    grouped.women,
    [
      (p) => p.name.toLowerCase().includes("saree"),
      (p) =>
        p.name.toLowerCase().includes("kurti") ||
        p.name.toLowerCase().includes("dress") ||
        p.name.toLowerCase().includes("piece"),
    ],
    2
  );

  // 3) Kids: 1 product
  takeMatching(grouped.kids, [() => true], 1);

  // 4) Bags: 1 product (prefer handbag / backpack)
  takeMatching(
    grouped.bags,
    [
      (p) => p.name.toLowerCase().includes("handbag"),
      (p) => p.name.toLowerCase().includes("backpack"),
    ],
    1
  );

  // 5) Watches: 1 product
  takeMatching(grouped.watches, [() => true], 1);

  // 6) Bracelets / Perfume: 1 product to complete 8 cards across all 7 categories
  takeMatching(grouped.bracelets, [() => true], 1);

  if (selected.length < 8) {
    takeMatching(grouped.perfume, [() => true], 1);
  }

  for (const item of items) {
    if (selected.length >= 8) break;
    if (!pickedIds.has(item.id)) {
      pickedIds.add(item.id);
      selected.push(item);
    }
  }

  return selected.slice(0, 8);
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<{
    name?: string;
    email?: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data) || !isMounted) return;

        const activeItems = Array.from(
          new Map(
            data
              .filter((item: Product) => item.isActive)
              .map((item: Product) => [item.id, item])
          ).values()
        );

        setProducts(activeItems);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function checkAdminStatus() {
      try {
        const res = await fetch("/api/admin/me", {
          cache: "no-store",
          credentials: "include",
        });

        if (!res.ok) {
          if (isMounted) {
            setIsAdmin(false);
            setAdminUser(null);
          }
          return;
        }

        const data = await res.json();
        if (isMounted) {
          setIsAdmin(Boolean(data?.admin));
          setAdminUser(data?.user ?? null);
        }
      } catch {
        if (isMounted) {
          setIsAdmin(false);
          setAdminUser(null);
        }
      }
    }

    checkAdminStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  const latestArrivals = useMemo(
    () => pickBalancedLatestArrivals(products),
    [products]
  );

  return (
    <main className="min-h-screen bg-[#F7F4EC] text-[#343A32]">
      {/* Top Announcement Bar */}
      {/* Header */}
      {/* Single Editorial Hero Banner */}
      <section className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6 sm:pt-6">
        <div className="relative min-h-[430px] w-full overflow-hidden rounded-2xl border border-[#343A32]/15 bg-[#252C22] sm:min-h-[470px] lg:min-h-[500px]">
          <img
            src={HERO_BANNER.image}
            alt="RNS Men, Women and Kids Clothing Collection"
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1D231B]/90 via-[#1D231B]/65 to-[#1D231B]/25" />

          <div className="relative z-10 flex min-h-[430px] w-full items-center px-6 py-9 text-white sm:min-h-[470px] sm:px-12 lg:min-h-[500px] lg:px-16">
            <div className="max-w-2xl">
              <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5D6B9] sm:text-xs">
                {HERO_BANNER.eyebrow}
              </p>

              <h1 className="whitespace-pre-line text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl">
                {HERO_BANNER.title}
              </h1>

              <p className="mt-3.5 max-w-xl text-xs leading-5 text-white/90 sm:text-sm sm:leading-6">
                {HERO_BANNER.description}
              </p>

              {/* Men, Women, Kids Clothing Highlights */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-sm sm:grid-cols-3 sm:gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5D6B9]">
                    Men&apos;s Wear
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/80">
                    Panjabis, casual shirts &amp; classic tees
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5D6B9]">
                    Women&apos;s Wear
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/80">
                    Sarees, kurtis, 3-piece &amp; everyday grace
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5D6B9]">
                    Kids&apos; Wear
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/80">
                    Playful outfits &amp; frocks by age group
                  </p>
                </div>
              </div>

              {/* Quick Department Links */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F7F4EC] px-5 py-2.5 text-xs font-semibold text-[#343A32] shadow-sm transition hover:bg-[#C6A56B] hover:text-white"
                >
                  Explore Clothing
                  <span>-&gt;</span>
                </Link>

                <Link
                  href="/products?category=women"
                  className="rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20"
                >
                  Women
                </Link>

                <Link
                  href="/products?category=men"
                  className="rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20"
                >
                  Men
                </Link>

                <Link
                  href="/products?category=kids"
                  className="rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20"
                >
                  Kids
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#71896C]">
              DISCOVER MORE
            </p>
            <h2 className="text-2xl font-semibold sm:text-3xl">
              Shop by category
            </h2>
          </div>
          <Link
            href="/products"
            className="border-b border-[#343A32] pb-0.5 text-xs transition hover:border-[#71896C] hover:text-[#71896C]"
          >
            View all -&gt;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              href={`/products?category=${cat.slug}`}
              key={cat.slug}
              className="group overflow-hidden rounded-xl border border-[#343A32]/15 bg-white transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-square overflow-hidden bg-[#E0E9DF]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="border-t border-[#343A32]/10 p-3 text-center">
                <h3 className="text-sm font-semibold">{cat.name}</h3>
                <p className="mt-0.5 text-[11px] text-[#747B6D]">
                  {cat.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Arrivals */}
      <section className="bg-[#E0E9DF] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#71896C]">
                SELECTED FOR YOU
              </p>
              <h2 className="text-3xl font-light sm:text-4xl">
                Latest arrivals
              </h2>
            </div>
            <Link
              href="/products"
              className="border-b border-[#343A32] pb-1 text-xs transition hover:border-[#71896C] hover:text-[#71896C]"
            >
              Shop all -&gt;
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="aspect-[3/4] animate-pulse rounded-xl bg-[#CFD9CC]"
                />
              ))}
            </div>
          ) : latestArrivals.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-lg font-light">
                New favourites are on their way.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block border-b border-[#343A32] pb-1 text-xs"
              >
                Explore products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {latestArrivals.map((product) => {
                const catSlug = detectCategorySlug(product);
                const subtitle = getEnglishSubtitle(product, catSlug);

                return (
                  <Link
                    href={`/products/${product.id}`}
                    key={product.id}
                    className="group overflow-hidden rounded-xl bg-[#F7F4EC] p-3 shadow-sm transition hover:shadow-md"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#D5DED1]">
                      <img
                        src={getProductImage(product.name, product.imageUrl, catSlug)}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />

                      <span className="absolute left-2.5 top-2.5 rounded bg-white/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.15em]">
                        {catSlug !== "general" ? catSlug.toUpperCase() : "RNS EDIT"}
                      </span>

                      {product.stock <= 0 && (
                        <span className="absolute bottom-2.5 left-2.5 rounded bg-[#343A32] px-2.5 py-1 text-[9px] uppercase tracking-widest text-white">
                          Sold out
                        </span>
                      )}
                    </div>

                    <div className="pt-3.5">
                      <h3 className="text-sm font-medium transition group-hover:text-[#71896C] sm:text-base">
                        {product.name}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-xs text-[#747B6D]">
                        {subtitle}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm font-semibold">
                          BDT {Number(product.price).toLocaleString("en-BD")}
                        </p>
                        <p className="text-[10px] uppercase tracking-wider text-[#747B6D]">
                          {product.stock > 0 ? "In stock" : "Unavailable"}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
