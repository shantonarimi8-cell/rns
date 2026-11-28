
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
};

const photos = {
  women: "/images/women-kurti.jpg",
  men: "/images/men-panjabi.jpg",
  kids: "/images/baby-collection.jpg",
  bags: "/images/classic-bags.jpg",
  watches: "/images/watches.jpg",
  perfume: "/images/perfumes.jpg",
  bracelets: "/images/bracelets.jpg",
  placeholder: "/images/product-placeholder.jpg",
};

const slides = [
  {
    label: "THE WOMEN'S COLLECTION",
    title: "Elegance in\nevery thread.",
    description:
      "Beautiful kurtis, traditional three-piece suits and graceful everyday clothing.",
    button: "Explore Women",
    href: "/products?category=women",
    image: photos.women,
  },
  {
    label: "THE MEN'S COLLECTION",
    title: "Classic style.\nTimeless comfort.",
    description:
      "Discover elegant panjabis and traditional clothing for every occasion.",
    button: "Explore Men",
    href: "/products?category=men",
    image: photos.men,
  },
  {
    label: "THE LITTLE COLLECTION",
    title: "Little styles.\nLovely moments.",
    description:
      "Explore beautiful and comfortable collections for little ones.",
    button: "Explore Kids",
    href: "/products?category=kids",
    image: photos.kids,
  },
];

const categories = [
  {
    name: "Women",
    subtitle: "Kurti & three piece",
    slug: "women",
    image: photos.women,
  },
  {
    name: "Men",
    subtitle: "Panjabi & clothing",
    slug: "men",
    image: photos.men,
  },
  {
    name: "Kids",
    subtitle: "Little collections",
    slug: "kids",
    image: photos.kids,
  },
  {
    name: "Bags",
    subtitle: "Classic everyday bags",
    slug: "bags",
    image: photos.bags,
  },
  {
    name: "Watches",
    subtitle: "Timeless pieces",
    slug: "watches",
    image: photos.watches,
  },
  {
    name: "Perfume",
    subtitle: "Beautiful fragrances",
    slug: "perfume",
    image: photos.perfume,
  },
  {
    name: "Bracelets",
    subtitle: "Elegant details",
    slug: "bracelets",
    image: photos.bracelets,
  },
];

const featuredItems = [
  {
    title: "Women",
    subtitle: "Elegant everyday clothing",
    image: photos.women,
    href: "/products?category=women",
  },
  {
    title: "Men",
    subtitle: "Traditional panjabi",
    image: photos.men,
    href: "/products?category=men",
  },
  {
    title: "Baby Collection",
    subtitle: "Lovely little collections",
    image: photos.kids,
    href: "/products?category=kids",
  },
  {
    title: "Classic Bags",
    subtitle: "Carry with style",
    image: photos.bags,
    href: "/products?category=bags",
  },
];

function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={`${alt} image unavailable`}
        className={`flex items-center justify-center bg-[#E8E5DA] ${className}`}
      >
        <span className="px-4 text-center text-xs tracking-widest text-[#71816B]">
          RNS COLLECTION
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Product loading failed");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          const uniqueProducts = Array.from(
            new Map(
              data
                .filter((p: Product) => p.isActive)
                .map((product: Product) => [product.id, product])
            ).values()
          );

          setProducts(uniqueProducts);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[activeSlide];

  return (
    <main className="min-h-screen bg-[#F7F4EC] text-[#343A32]">

      {/* Announcement */}
      <div className="bg-[#343A32] px-4 py-2.5 text-center text-[10px] tracking-[0.22em] text-white sm:text-xs">
        DISCOVER BEAUTIFUL COLLECTIONS WITH RNS
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#343A32]/10 bg-[#F7F4EC]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="text-3xl font-semibold tracking-[0.2em]">
            RNS<span className="text-[#C6A56B]">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-medium uppercase tracking-[0.16em] md:flex">
            <Link href="/">Home</Link>
            <Link href="/products?category=women">Women</Link>
            <Link href="/products?category=men">Men</Link>
            <Link href="/products?category=kids">Kids</Link>
            <Link href="/products">Shop All</Link>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            <Link href="/login" className="hidden sm:block">
              Account
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="text-2xl">
              ♡
            </Link>
            <Link href="/cart" aria-label="Cart" className="text-xl">
              🛍
            </Link>
          </div>
        </div>

        <div className="flex justify-center gap-7 border-t border-[#343A32]/10 px-4 py-3 text-[10px] font-medium uppercase tracking-[0.15em] md:hidden">
          <Link href="/products">Shop All</Link>
          <Link href="/products?category=women">Women</Link>
          <Link href="/products?category=men">Men</Link>
          <Link href="/products?category=kids">Kids</Link>
        </div>
      </header>

      {/* Hero Slider */}
      <section className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative min-h-[520px] overflow-hidden bg-[#E0E9DF] sm:min-h-[650px]">

          {slides.map((item, index) => (
            <div
              key={item.label}
              aria-hidden={activeSlide !== index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                activeSlide === index
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <ProductImage
                src={item.image}
                alt={item.label}
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-[#252C22]/75 via-[#252C22]/30 to-transparent" />

              <div className="relative flex min-h-[520px] items-center px-7 py-20 text-white sm:min-h-[650px] sm:px-16 lg:px-24">
                <div className="max-w-2xl">
                  <p className="mb-6 text-[10px] font-semibold tracking-[0.3em] text-[#E5D6B9] sm:text-xs">
                    {item.label}
                  </p>

                  <h1 className="whitespace-pre-line text-5xl font-light leading-[1.08] tracking-tight sm:text-7xl lg:text-[86px]">
                    {item.title}
                  </h1>

                  <p className="mt-6 max-w-md text-sm leading-7 text-white/90 sm:text-base">
                    {item.description}
                  </p>

                  <Link
                    href={item.href}
                    tabIndex={activeSlide === index ? 0 : -1}
                    className="mt-9 inline-flex items-center gap-8 bg-[#F7F4EC] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#343A32] transition hover:bg-[#C6A56B]"
                  >
                    {item.button}
                    <span className="text-lg">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}

          <div className="absolute bottom-7 right-7 z-10 flex items-center gap-4 sm:bottom-10 sm:right-12">
            <span className="text-xs tracking-widest text-white">
              0{activeSlide + 1} / 0{slides.length}
            </span>

            <div className="flex gap-2">
              {slides.map((item, index) => (
                <button
                  key={item.label}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-1 transition-all ${
                    activeSlide === index
                      ? "w-10 bg-white"
                      : "w-5 bg-white/50"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() =>
                setActiveSlide((v) => (v + 1) % slides.length)
              }
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-xl text-white hover:bg-white hover:text-[#343A32]"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="px-6 py-20 text-center sm:py-28">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#71896C]">
          WELCOME TO RNS
        </p>

        <h2 className="mx-auto max-w-3xl text-3xl font-light leading-tight sm:text-5xl">
          Style for every day.
          <br />
          <span className="font-serif italic text-[#71896C]">
            Beauty in every detail.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#747B6D]">
          Discover a thoughtful selection of clothing, accessories and
          everyday favourites, brought together in one place.
        </p>
      </section>

      {/* Four Featured Cards */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mb-9 text-center">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#71896C]">
            EXPLORE RNS
          </p>
          <h2 className="text-3xl font-light sm:text-4xl">
            Featured collections
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featuredItems.map((item) => (
            <Link
              href={item.href}
              key={item.title}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#E0E9DF]">
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                <div className="absolute bottom-5 left-5 text-white">
                  <h3 className="text-xl font-medium sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-wider text-white/85">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 text-xs">
                    Shop collection ↗
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* All Categories */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mb-9 flex items-end justify-between">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#71896C]">
              DISCOVER MORE
            </p>
            <h2 className="text-3xl font-light sm:text-4xl">
              Shop by category
            </h2>
          </div>

          <Link
            href="/products"
            className="hidden border-b border-[#343A32] pb-1 text-xs sm:block"
          >
            View all ↗
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              href={`/products?category=${category.slug}`}
              key={category.slug}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#E0E9DF]">
                <ProductImage
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 text-white">
                  <h3 className="text-xl font-medium sm:text-2xl">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-wider text-white/85">
                    {category.subtitle}
                  </p>
                  <p className="mt-3 text-xs">
                    Shop collection ↗
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Products */}
      <section className="bg-[#E0E9DF] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#71896C]">
                SELECTED FOR YOU
              </p>

              <h2 className="text-3xl font-light sm:text-4xl">
                Latest arrivals
              </h2>

              <p className="mt-3 text-sm text-[#747B6D]">
                Find something lovely for your collection.
              </p>
            </div>

            <Link
              href="/products"
              className="hidden border-b border-[#343A32] pb-1 text-xs sm:block"
            >
              Shop all ↗
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-[3/4] animate-pulse bg-[#CFD9CC]"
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
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {products.slice(0, 8).map((product) => (
                <Link
                  href={`/products/${product.id}`}
                  key={product.id}
                  className="group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#D5DED1]">
                    <ProductImage
                      src={product.imageUrl || photos.placeholder}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 bg-[#F7F4EC] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em]">
                      RNS EDIT
                    </span>

                    {product.stock <= 0 && (
                      <span className="absolute bottom-3 left-3 bg-[#343A32] px-3 py-2 text-[9px] uppercase tracking-widest text-white">
                        Sold out
                      </span>
                    )}
                  </div>

                  <div className="pt-4">
                    <h3 className="text-sm font-medium group-hover:text-[#71896C] sm:text-base">
                      {product.name}
                    </h3>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">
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

      {/* Closing Banner */}
      <section className="mx-auto max-w-[1440px] px-3 py-16 sm:px-6 sm:py-24">
        <div className="flex min-h-[400px] items-center bg-[#71896C]">
          <div className="max-w-xl px-7 py-16 text-white sm:px-16">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E5E9D9]">
              THE RNS EXPERIENCE
            </p>

            <h2 className="text-4xl font-light leading-tight sm:text-6xl">
              Discover your
              <br />
              <span className="font-serif italic">
                everyday elegance.
              </span>
            </h2>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/85">
              Thoughtful collections, beautiful details and timeless style.
            </p>

            <Link
              href="/products"
              className="mt-8 inline-block bg-[#F7F4EC] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#343A32] hover:bg-[#C6A56B]"
            >
              Discover RNS ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#343A32] px-6 pb-8 pt-16 text-[#F7F4EC] sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-[1440px] gap-12 border-b border-white/15 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link
              href="/"
              className="text-4xl font-semibold tracking-[0.2em]"
            >
              RNS<span className="text-[#C6A56B]">.</span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              A thoughtful destination for clothing, accessories and timeless
              everyday style.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A56B]">
              Explore
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/70">
              <Link href="/products">Shop all</Link>
              <Link href="/products?category=women">Women</Link>
              <Link href="/products?category=men">Men</Link>
              <Link href="/products?category=kids">Kids</Link>
              <Link href="/wishlist">Wishlist</Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A56B]">
              Your account
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/70">
              <Link href="/login">Login</Link>
              <Link href="/register">Create account</Link>
              <Link href="/orders">My orders</Link>
              <Link href="/cart">Shopping cart</Link>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 pt-7 text-[10px] tracking-wider text-white/45 sm:flex-row">
          <p>© {new Date().getFullYear()} RNS. All rights reserved.</p>
          <p>MADE FOR YOUR EVERYDAY STYLE.</p>
        </div>
      </footer>
    </main>
  );
}
