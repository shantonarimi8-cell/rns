"use client";

import { useEffect, useState } from "react";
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
};

const HERO_BANNER = {
  eyebrow: "RNS ATELIER • MEN, WOMEN & KIDS CLOTHING",
  title: "Crafted wardrobes for\nevery generation.",
  description:
    "RNS brings together refined everyday wear and festive essentials across Men, Women, and Kids—from breathable panjabis, shirts, sarees, and kurtis to age-sized kids outfits.",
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
    subtitle: "Classic everyday bags",
    slug: "bags",
    image:
      "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg",
  },
];

function getProductImage(name: string, customImageUrl: string | null) {
  const lower = name.toLowerCase().trim();

  if (lower === "cute toddler outfit") {
    return "https://i.pinimg.com/736x/f3/f0/45/f3f045adbaaead93ebc189ba9dd920a8.jpg";
  }
  if (lower === "kids t-shirt" || lower === "kids t shirt") {
    return "https://i.pinimg.com/736x/9f/fc/e4/9ffce425ea756186e7f9947c313023bd.jpg";
  }
  if (lower === "baby frock") {
    return "https://i.pinimg.com/736x/f4/1c/3a/f41c3a15f6a3de2096e3e6bf8bfed526.jpg";
  }
  if (lower === "classic t-shirt" || lower === "men classic t-shirt") {
    return "https://i.pinimg.com/736x/18/e3/26/18e3261aa50ce62d7b456dd005834270.jpg";
  }
  if (lower === "floral kurti") {
    return "https://i.pinimg.com/736x/95/58/62/955862578cbdadd5dee6f4103c81f75b.jpg";
  }
  if (lower === "cotton saree") {
    return "https://i.pinimg.com/736x/68/3a/d9/683ad94107f43a347ac5506b4300a3b2.jpg";
  }
  if (lower === "cotton panjabi") {
    return "https://i.pinimg.com/736x/de/5b/19/de5b19e597b56e291cf3451975738991.jpg";
  }
  if (lower === "casual shirt") {
    return "https://i.pinimg.com/736x/1f/e9/3f/1fe93fdde9848a33f9dd5504423803e9.jpg";
  }
  if (lower === "silver chain bracelet") {
    return "https://i.pinimg.com/736x/a6/43/56/a643568023795ebe6c19784bd10f7986.jpg";
  }
  if (lower === "beaded bracelet") {
    return "https://i.pinimg.com/736x/8b/21/69/8b2169446009ba0865f75c15523bab2a.jpg";
  }
  if (lower === "classic analog watch") {
    return "https://i.pinimg.com/736x/86/de/22/86de22dd7cd23bcdfc948d84c0b51376.jpg";
  }
  if (lower === "digital sports watch") {
    return "https://i.pinimg.com/736x/3a/46/5b/3a465ba623293cdd7ab447f5ca04a7c0.jpg";
  }
  if (lower === "ocean breeze perfume") {
    return "https://i.pinimg.com/1200x/13/f6/12/13f61298d7a35574964cdd3929808888.jpg";
  }
  if (lower === "royal oud perfume") {
    return "https://i.pinimg.com/736x/c1/03/50/c1035070e4269edbf9096ff1d4a03317.jpg";
  }
  if (lower === "canvas backpack") {
    return "https://i.pinimg.com/736x/b1/29/b9/b129b924a0f81222235788402a7f1d09.jpg";
  }
  if (lower === "leather handbag") {
    return "https://i.pinimg.com/736x/5b/bd/95/5bbd9598b289cfc3ffbfcc2ca530e59d.jpg";
  }

  if (customImageUrl) return customImageUrl;

  return "https://i.pinimg.com/736x/38/8b/a8/388ba8cdd136eb04057fe5c4af9ef1a1.jpg";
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
        const res = await fetch("/api/products");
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

  return (
    <main className="min-h-screen bg-[#F7F4EC] text-[#343A32]">
      {/* Top Announcement Bar */}
      <div className="bg-[#343A32] px-4 py-2.5 text-center text-[10px] tracking-[0.22em] text-white sm:text-xs">
        DISCOVER BEAUTIFUL COLLECTIONS WITH RNS
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#343A32]/10 bg-[#F7F4EC]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="text-3xl font-semibold tracking-[0.2em]">
            RNS
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-medium uppercase tracking-[0.16em] md:flex">
            <Link href="/" className="transition hover:text-[#71896C]">
              Home
            </Link>
            <Link
              href="/products?category=women"
              className="transition hover:text-[#71896C]"
            >
              Women
            </Link>
            <Link
              href="/products?category=men"
              className="transition hover:text-[#71896C]"
            >
              Men
            </Link>
            <Link
              href="/products?category=kids"
              className="transition hover:text-[#71896C]"
            >
              Kids
            </Link>
            <Link href="/products" className="transition hover:text-[#71896C]">
              Shop All
            </Link>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            {isAdmin ? (
              <>
                <Link
                  href="/admin"
                  className="rounded-lg bg-[#343A32] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#71896C]"
                >
                  Admin
                </Link>
                <span className="hidden text-xs text-[#747B6D] lg:inline">
                  {adminUser?.name || adminUser?.email || "Admin"}
                </span>
              </>
            ) : (
              <Link
                href="/login"
                className="hidden transition hover:text-[#71896C] sm:block"
              >
                Login
              </Link>
            )}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="text-2xl transition hover:text-[#71896C]"
            >
              ♡
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className="text-xl transition hover:text-[#71896C]"
            >
              🛍
            </Link>
          </div>
        </div>
      </header>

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
                    Men’s Wear
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/80">
                    Panjabis, casual shirts &amp; classic tees
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5D6B9]">
                    Women’s Wear
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-white/80">
                    Sarees, kurtis, 3-piece &amp; everyday grace
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5D6B9]">
                    Kids’ Wear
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
                  <span>↗</span>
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
            View all ↗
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
              Shop all ↗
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
          ) : products.length === 0 ? (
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
              {products.slice(0, 8).map((product) => (
                <Link
                  href={`/products/${product.id}`}
                  key={product.id}
                  className="group overflow-hidden rounded-xl bg-[#F7F4EC] p-3 shadow-sm transition hover:shadow-md"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#D5DED1]">
                    <img
                      src={getProductImage(product.name, product.imageUrl)}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <span className="absolute left-2.5 top-2.5 rounded bg-white/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.15em]">
                      RNS EDIT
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
                    <div className="mt-1.5 flex items-center justify-between">
                      <p className="text-sm font-semibold">
                        ৳{Number(product.price).toLocaleString("en-BD")}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-[#747B6D]">
                        {product.stock > 0 ? "In stock" : "Unavailable"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}