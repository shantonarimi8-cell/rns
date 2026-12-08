"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "../cart-context";
import {
  formatProductSize,
  getDefaultProductSize,
  getProductSizeOptions,
  KIDS_AGE_SIZES,
} from "../product-sizing";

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

const categoryNames: Record<string, string> = {
  men: "Men",
  women: "Women",
  kids: "Kids",
  bracelets: "Bracelets",
  watches: "Watches",
  perfume: "Perfume",
  bags: "Bags",
};

const categoryTabs = [
  { label: "All", href: "/products", slug: null },
  { label: "Women", href: "/products?category=women", slug: "women" },
  { label: "Men", href: "/products?category=men", slug: "men" },
  { label: "Kids", href: "/products?category=kids", slug: "kids" },
  { label: "Watches", href: "/products?category=watches", slug: "watches" },
  { label: "Bracelets", href: "/products?category=bracelets", slug: "bracelets" },
  { label: "Perfume", href: "/products?category=perfume", slug: "perfume" },
  { label: "Bags", href: "/products?category=bags", slug: "bags" },
];

const womenSubFilters = [
  { label: "All Women", href: "/products?category=women" },
  { label: "Saree", href: "/products?search=saree" },
  { label: "Hijab", href: "/products?search=hijab" },
  { label: "3 Piece", href: "/products?search=3%20piece" },
  { label: "Kurti", href: "/products?search=kurti" },
];

const CATEGORY_PRODUCT_IMAGES: Record<string, Record<string, string>> = {
  men: {
    "cotton panjabi":
      "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg",
    "casual shirt":
      "https://i.pinimg.com/736x/1f/e9/3f/1fe93fdde9848a33f9dd5504423803e9.jpg",
    "classic t-shirt":
      "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg",
    "linen half sleeve shirt":
      "https://i.pinimg.com/736x/9e/02/9b/9e029bc98fe4e4b57378245dd91a5acf.jpg",
    "textured festive panjabi":
      "https://i.pinimg.com/1200x/03/70/d6/0370d6f12285f95116552c236a9610e5.jpg",
    "polo collar tee":
      "https://i.pinimg.com/736x/20/65/6e/20656e3a6ed272ddce5f34e7160fee80.jpg",
    "oxford formal shirt": "https://i.pinimg.com/1200x/e1/4b/60/e14b60b66e4bfe87e6e3d2bb00226f9e.jpg",
    "oversized street tee": "https://i.pinimg.com/736x/0e/87/d0/0e87d0a36d6da5ee48c6c7762c2485ab.jpg",
    "chino everyday trousers": "https://i.pinimg.com/736x/83/84/64/838464fff79e30512269268fddc413ae.jpg",
    "minimalist kurta shirt": "https://i.pinimg.com/736x/03/ae/8d/03ae8d779023c46c00d8977efd169f77.jpg",
  },
  women: {
    "floral kurti":
      "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg",
    "cotton saree":
      "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg",
    "embroidered three piece": "https://i.pinimg.com/736x/fb/80/f9/fb80f9ea1c8b8981dbc4f80476538f14.jpg",
    "linen tunic top": "https://i.pinimg.com/736x/fc/b1/68/fcb1687d5bbe2c51aa70fdfa64937cbe.jpg",
    "jamdani cotton saree": "https://i.pinimg.com/1200x/62/15/9b/62159b9f35d72ea4800c85a05ca90def.jpg",
    "a-line printed kurti": "https://i.pinimg.com/736x/18/af/39/18af39e317615b6c027b2d07162ac7f9.jpg",
    "chiffon dupatta set": "https://i.pinimg.com/736x/19/8b/0d/198b0dd0e22bc2f0d0571ff7d16f0646.jpg",
    "relaxed palazzo set": "https://i.pinimg.com/736x/7e/3f/20/7e3f20006624e59232e93f9e1509c1fd.jpg",
    "pastel straight kurti": "https://i.pinimg.com/736x/7e/f0/2d/7ef02dbc731b289fcb51afe8a522d4ab.jpg",
    "festive silk blend saree": "https://i.pinimg.com/736x/de/58/56/de58569e7553554266bbd1e6d7e51f34.jpg",
  },
  kids: {
    "kids cotton shirt": "https://i.pinimg.com/736x/16/f0/f3/16f0f3f5992d83b57040f8fd6f69525d.jpg",
    "kids denim shirt": "https://i.pinimg.com/736x/45/72/28/457228b29480130c6e4863cb555685ea.jpg",
    "cute toddler outfit":
      "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg",
    "kids t-shirt":
      "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg",
    "baby frock":
      "https://i.pinimg.com/736x/96/2f/6e/962f6e37b25a5676d8bc777816ca926b.jpg",
    "kids festive panjabi": "https://i.pinimg.com/736x/f4/bc/5a/f4bc5a08aaafabbff83a8d531531fb50.jpg",
    "kids denim shorts set": "https://i.pinimg.com/736x/01/dd/79/01dd79ae47a519cbc25e41af5eda9dc4.jpg",
    "kids striped polo": "https://i.pinimg.com/736x/99/0a/fb/990afb2bfbedead23cd7c8c142973b32.jpg",
    "kids hooded cardigan": "https://i.pinimg.com/736x/b4/19/ae/b419aef886e780182d371123acad0fdf.jpg",
  },
  bracelets: {
    "silver chain bracelet":
      "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg",
    "beaded bracelet":
      "https://i.pinimg.com/736x/8b/21/69/8b2169446009ba0865f75c15523bab2a.jpg",
    "minimalist gold cuff": "https://i.pinimg.com/736x/96/fe/a7/96fea7b20202c3b38086dd2ad53a3b57.jpg",
    "pearl charm bracelet": "https://i.pinimg.com/1200x/6d/ed/89/6ded899d4f9a994ff5ef71c36085901f.jpg",
    "braided leather band": "https://i.pinimg.com/736x/d7/39/c4/d739c47df500d726cfd47d4555f035b2.jpg",
    "layered link bracelet": "https://i.pinimg.com/736x/34/c5/9a/34c59a29ff2ccc01a6fc769aabc7c9ae.jpg",
    "natural stone wristband": "https://i.pinimg.com/736x/fd/5e/e4/fd5ee4c4dba686574d949b791f5428a1.jpg",
    "dainty heart bracelet": "https://i.pinimg.com/1200x/b4/ee/c4/b4eec46a141dde2eee323d4d418152eb.jpg",
    "twisted rope bangle": "https://i.pinimg.com/736x/06/af/c4/06afc4a29a38a5f04bc4059ebc2f408b.jpg",
    "woven friendship pack": "https://i.pinimg.com/1200x/f1/48/80/f14880e8859d398101c662df5642e671.jpg",
  },
  watches: {
    "classic analog watch":
      "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg",
    "digital sports watch":
      "https://i.pinimg.com/736x/3a/46/5b/3a465ba623293cdd7ab447f5ca04a7c0.jpg",
    "minimalist mesh watch": "https://i.pinimg.com/736x/b0/ac/27/b0ac2722882470b68f7231447c70953b.jpg",
    "chronograph steel watch": "https://i.pinimg.com/736x/b9/f4/db/b9f4db3fe25742f45b0a17a6792852e7.jpg",
    "petite leather watch": "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
    "olive field watch": "https://i.pinimg.com/736x/5a/33/61/5a336176c671af884a9878d2f81c3cf6.jpg",
    "two-tone dress watch": "https://i.pinimg.com/736x/7f/73/a3/7f73a39770646bad564dfae2d8451977.jpg",
    "led fitness band watch": "https://i.pinimg.com/1200x/26/4d/fc/264dfccd0695a4e2906f9e594b2219fd.jpg",
    "square vintage watch": "https://i.pinimg.com/736x/22/75/32/2275326621d91b08cae0b795b4ba7e3d.jpg",
    "everyday quartz watch": "https://i.pinimg.com/1200x/d1/25/69/d12569b4728c639716829ea0a7ff12ac.jpg",
  },
  perfume: {
    "ocean breeze perfume":
      "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg",
    "royal oud perfume":
      "https://i.pinimg.com/736x/c1/03/50/c1035070e4269edbf9096ff1d4a03317.jpg",
    "amber woods eau de parfum": "https://i.pinimg.com/1200x/26/f6/44/26f6447c6d8e894ac3e7538c9ba57a40.jpg",
    "citrus neroli mist": "https://i.pinimg.com/736x/eb/65/39/eb653938e6a623200b59b00887ea3757.jpg",
    "velvet rose perfume": "https://i.pinimg.com/736x/8c/44/73/8c44730787180d7c1e620b805cd96b34.jpg",
    "midnight cedar cologne": "https://i.pinimg.com/736x/f8/1d/42/f81d4256d4b2b5a1c78c994bce50c4ee.jpg",
    "vanilla musk body mist": "https://i.pinimg.com/736x/07/89/16/078916d914935bb1fd12e15fc29c0144.jpg",
    "white tea eau fraiche": "https://i.pinimg.com/736x/c2/de/25/c2de258fce7c380b823e184d0355b241.jpg",
    "saffron spice extrait": "https://i.pinimg.com/736x/d5/f3/bb/d5f3bba7885674469401d8df375d834b.jpg",
    "pocket travel perfume set": "https://i.pinimg.com/736x/d4/86/99/d486998293b9c76e08dba265b546e2e3.jpg",
  },
  bags: {
    "canvas backpack":
      "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg",
    "leather handbag":
      "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
    "everyday canvas tote": "https://i.pinimg.com/736x/d7/5b/ee/d75bee38b3aef3f697bc634ca4d9639c.jpg",
    "structured top handle bag": "https://i.pinimg.com/1200x/19/d9/e0/19d9e023d8aa04378b0a779ac52bad79.jpg",
    "crossbody sling bag": "https://i.pinimg.com/1200x/4c/6e/ea/4c6eeae9766f306151fe8e284f54b803.jpg",
    "laptop messenger bag": "https://i.pinimg.com/736x/cb/1f/74/cb1f7428400c9189881b51ea3abfd78d.jpg",
    "mini bucket bag": "https://i.pinimg.com/1200x/bf/26/b4/bf26b45a3e98d2ea2353f324887b96c4.jpg",
    "weekend duffle bag": "https://i.pinimg.com/736x/71/7c/e5/717ce5fc5acee8f5861cf4f9fdf4ab5c.jpg",
    "zipper pouch organizer": "https://i.pinimg.com/736x/9e/28/b7/9e28b75d5c2d5e6471bc58f76e6bcda1.jpg",
    "minimalist rolltop pack": "https://i.pinimg.com/736x/e0/2d/a8/e02da855656b3c362a52a280b420402f.jpg",
  },
};

const ALL_PRODUCT_IMAGES: Record<string, string> = Object.values(
  CATEGORY_PRODUCT_IMAGES
).reduce((acc, group) => {
  for (const [name, url] of Object.entries(group)) {
    acc[name.toLowerCase().trim()] = url;
  }
  return acc;
}, {} as Record<string, string>);

function getProductImage(name: string, customImageUrl: string | null) {
  const lower = name.toLowerCase().trim().replace(/\s+/g, " ");
  const mapped = ALL_PRODUCT_IMAGES[lower];

  if (mapped && mapped.trim().length > 0) return mapped.trim();
  if (customImageUrl && customImageUrl.trim().length > 0) return customImageUrl.trim();

  return "https://i.pinimg.com/736x/38/8b/a8/388ba8cdd136eb04057fe5c4af9ef1a1.jpg";
}

function ProductsContent() {
  const { addToCart } = useCart();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartError, setCartError] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [addingKeys, setAddingKeys] = useState<Record<string, boolean>>({});
  const addGuardRef = useRef(new Set<string>());

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (search) params.set("search", search);

        const query = params.toString();
        const url = query ? `/api/products?${query}` : "/api/products";
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data: Product[] = await response.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [category, search]);

  const handleSizeSelect = (productId: number, size: string) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const handleAddToCart = (product: Product) => {
    const sizeOptions = getProductSizeOptions(product, category);
    const defaultSize = getDefaultProductSize(sizeOptions);
    const rawSize = sizeOptions
      ? selectedSizes[product.id] || defaultSize
      : undefined;
    const formattedSize = formatProductSize(rawSize, sizeOptions);
    const feedbackKey = `${product.id}-${formattedSize || "default"}`;

    if (addGuardRef.current.has(feedbackKey)) return;
    addGuardRef.current.add(feedbackKey);
    setAddingKeys((current) => ({ ...current, [feedbackKey]: true }));

    const added = addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      stock: product.stock,
      ...(formattedSize ? { size: formattedSize } : {}),
    });

    if (!added) {
      addGuardRef.current.delete(feedbackKey);
      setAddingKeys((current) => {
        const next = { ...current };
        delete next[feedbackKey];
        return next;
      });
      setCartError(
        `Only ${product.stock} of ${product.name} are available. Reduce the quantity in your cart before adding more.`
      );
      return;
    }

    setCartError("");
    setAddedKey(feedbackKey);
    setTimeout(() => {
      addGuardRef.current.delete(feedbackKey);
      setAddingKeys((current) => {
        const next = { ...current };
        delete next[feedbackKey];
        return next;
      });
    }, 500);
    setTimeout(() => {
      setAddedKey((curr) => (curr === feedbackKey ? null : curr));
    }, 1500);
  };

  let heading = "All Products";
  if (search) {
    heading = `Results for "${search}"`;
  } else if (category) {
    heading = categoryNames[category] || "Products";
  }

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 md:py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
            RNS Collection
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl md:text-4xl">
            {heading}
          </h1>
        </div>

        <Link
          href="/cart"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 transition hover:border-black hover:bg-neutral-50 sm:text-sm"
        >
          View Cart &rarr;
        </Link>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
        {categoryTabs.map((tab) => {
          const isActive =
            (!category && !search && tab.slug === null) ||
            category === tab.slug;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                isActive
                  ? "bg-neutral-900 text-white shadow-sm"
                  : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400 hover:bg-white"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {(category === "women" ||
        ["saree", "hijab", "3 piece", "kurti"].includes(
          (search || "").toLowerCase()
        )) && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {womenSubFilters.map((sub) => (
            <Link
              key={sub.label}
              href={sub.href}
              className="shrink-0 rounded-md border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600 transition hover:border-neutral-900 hover:text-neutral-900"
            >
              {sub.label}
            </Link>
          ))}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-xl border border-neutral-100 bg-white p-3"
            >
              <div className="aspect-[3/4] w-full rounded-lg bg-neutral-200" />
              <div className="mt-3 h-4 w-3/4 rounded bg-neutral-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-neutral-100" />
              <div className="mt-4 h-9 w-full rounded-lg bg-neutral-200" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {cartError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900"
        >
          {cartError}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-8 text-center">
          <p className="text-sm text-neutral-600 sm:text-base">
            {search
              ? "No products found for your search."
              : "No products available in this category yet."}
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-neutral-800 sm:text-sm"
          >
            Browse All Products
          </Link>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => {
            const sizeOptions = getProductSizeOptions(product, category);
            const isKids = sizeOptions === KIDS_AGE_SIZES;
            const activeSize =
              selectedSizes[product.id] || getDefaultProductSize(sizeOptions);
            const displaySizeLabel =
              formatProductSize(activeSize, sizeOptions) || "";
            const isAdded =
              addedKey === `${product.id}-${sizeOptions ? displaySizeLabel : "default"}`;
            const feedbackKey = `${product.id}-${sizeOptions ? displaySizeLabel : "default"}`;

            return (
              <div
                key={product.id}
                className="group flex flex-col justify-between rounded-xl border border-neutral-200/80 bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-3.5"
              >
                <div>
                  <Link
                    href={`/products/${product.id}`}
                    className="relative block overflow-hidden rounded-lg bg-neutral-100"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden">
                      <img
                        src={getProductImage(product.name, product.imageUrl)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>

                    {product.stock <= 0 ? (
                      <span className="absolute left-2 top-2 rounded-md bg-neutral-900/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        Sold Out
                      </span>
                    ) : product.stock <= 5 ? (
                      <span className="absolute left-2 top-2 rounded-md bg-amber-600/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Only {product.stock} left
                      </span>
                    ) : null}
                  </Link>

                  <div className="mt-3">
                    <Link href={`/products/${product.id}`}>
                      <h2 className="line-clamp-1 text-sm font-semibold text-neutral-900 group-hover:underline sm:text-base">
                        {product.name}
                      </h2>
                    </Link>

                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-500">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-sm font-bold text-neutral-900 sm:text-base">
                        ৳{product.price.toLocaleString()}
                      </p>
                      <span className="text-[11px] text-neutral-400">
                        Stock: {product.stock}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 border-t border-neutral-100 pt-2">
                  {sizeOptions && (
                    <div className="mb-2.5">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-neutral-500">
                          {isKids ? "Age (Yrs)" : "Size"}
                        </span>
                        <span className="text-[11px] font-semibold text-neutral-800">
                          {displaySizeLabel}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {sizeOptions.map((size) => {
                          const selected = activeSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSizeSelect(product.id, size)}
                              className={`rounded-md px-2 py-1 text-[11px] font-medium transition sm:text-xs ${
                                selected
                                  ? "bg-neutral-900 text-white"
                                  : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0 || Boolean(addingKeys[feedbackKey])}
                    className={`w-full rounded-lg py-2 text-xs font-semibold transition sm:py-2.5 sm:text-sm ${
                      product.stock <= 0
                        ? "cursor-not-allowed bg-neutral-200 text-neutral-500"
                        : isAdded
                          ? "bg-emerald-700 text-white"
                          : "bg-neutral-900 text-white hover:bg-neutral-800 active:scale-[0.99]"
                    }`}
                  >
                    {product.stock <= 0
                      ? "Out of Stock"
                      : isAdded
                        ? `Added (${sizeOptions ? displaySizeLabel : "1"}) ✓`
                        : "Add to Cart"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function Products() {
  return (
    <Suspense
      fallback={<p className="p-8 text-sm text-neutral-600">Loading products...</p>}
    >
      <ProductsContent />
    </Suspense>
  );
}