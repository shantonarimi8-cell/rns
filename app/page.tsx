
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
  women: "https://khwahish.co.uk/cdn/shop/files/20260119_193026.jpg?v=1769282618&width=1024",
  women2: "https://www.sanskrutistore.com/cdn/shop/files/20260109_111200.jpg?v=1770009848",
  women3: "https://shopforaurelia.com/cdn/shop/articles/simple-other-1778507203451-3pqmo.jpg?v=1778507297&width=1500",
  women4: "https://taanabaanachikankari.com/cdn/shop/articles/taana_baana_chikankari_collection.webp?v=1749408925",
  men: "https://www.sunnatwala.com/uploads/custom-images/premium-white-embroidered-chikankari-panjabi-diamond-pattern-2025-11-10-12-29-02-2954.png",
  men2: "https://panjabiave.com/cdn/shop/files/DSC05544_eca5d059-4790-46d0-acf5-90be52793e89.jpg?v=1772364436&width=1024",
  kids: "https://static.showit.co/1200/kQnUkC8c7hUGAoNj8aynmA/154154/product-photography-australia-0952.jpg",
  bags: "https://yochika.myshopify.com/cdn/shop/files/13p_125fc4ee-7724-4b21-b217-9eead93d82c0.jpg?v=1684806910&width=3840",
  accessories: "https://abhi930941.github.io/Ecommerce-Web/images/accessories.jpg",
  perfume: "https://veloraluxuryfashion.ca/cdn/shop/collections/luxury-brand-products-ranging-from-michael-kors-to-hermes.png?v=1769105802",
  shoes: "https://lf3-beecdn.bytetos.com/obj/ies-fe-bee/bee_prod/biz_809/tos_abaee72bcc96489ac2ab746794d3dc46.jpeg",
  baby: "https://cdn.sanity.io/images/kaeaimuz/production/484de37ce294c917ff2e43464f1a8309685ba13f-2000x2000.jpg",
};

const slides = [
  {
    label: "THE WOMEN'S COLLECTION",
    title: "Elegance in\nevery thread.",
    description:
      "Beautiful three-piece suits, traditional sarees and graceful everyday clothing.",
    button: "Explore Women",
    href: "/products?category=women",
    image: photos.women,
  },
  {
    label: "TRADITIONAL COLLECTION",
    title: "A touch of\nBangladeshi charm.",
    description:
      "Discover timeless designs, delicate embroidery and beautiful fabrics.",
    button: "Explore Collection",
    href: "/products",
    image: photos.women4,
  },
  {
    label: "THE MEN'S COLLECTION",
    title: "Classic style.\nTimeless comfort.",
    description:
      "Elegant panjabis, kurtas and everyday essentials for men.",
    button: "Explore Men",
    href: "/products?category=men",
    image: photos.men2,
  },
];

const categories = [
  { name: "Women", subtitle: "Three piece & saree", slug: "women", image: photos.women },
  { name: "Men", subtitle: "Panjabi & clothing", slug: "men", image: photos.men },
  { name: "Kids", subtitle: "Little collections", slug: "kids", image: photos.kids },
  { name: "Bags", subtitle: "Everyday essentials", slug: "bags", image: photos.bags },
  { name: "Watches", subtitle: "Timeless pieces", slug: "watches", image: photos.accessories },
  { name: "Perfume", subtitle: "Beautiful fragrances", slug: "perfume", image: photos.perfume },
  { name: "Bracelets", subtitle: "Elegant details", slug: "bracelets", image: photos.accessories },
];

function ProductImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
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
        if (!response.ok) throw new Error("Product loading failed");

        const data = await response.json();

        if (Array.isArray(data)) {
          setProducts(data.filter((p: Product) => p.isActive));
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
    <main className="min-h-screen bg-[#F8F5EF] text-[#302820]">

      {/* Announcement */}
      <div className="bg-[#302820] px-4 py-2.5 text-center text-[10px] tracking-[0.22em] text-white sm:text-xs">
        DISCOVER BEAUTIFUL COLLECTIONS WITH RNS
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#302820]/10 bg-[#F8F5EF]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="text-3xl font-semibold tracking-[0.2em]">
            RNS<span className="text-[#B18B62]">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-medium uppercase tracking-[0.16em] md:flex">
            <Link href="/">Home</Link>
            <Link href="/products?category=women">Women</Link>
            <Link href="/products?category=men">Men</Link>
            <Link href="/products?category=kids">Kids</Link>
            <Link href="/products">Shop All</Link>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            <Link href="/login" className="hidden sm:block">Account</Link>
            <Link href="/wishlist" aria-label="Wishlist" className="text-2xl">♡</Link>
            <Link href="/cart" aria-label="Cart" className="text-xl">🛍</Link>
          </div>
        </div>

        <div className="flex justify-center gap-7 border-t border-[#302820]/10 px-4 py-3 text-[10px] font-medium uppercase tracking-[0.15em] md:hidden">
          <Link href="/products">Shop All</Link>
          <Link href="/products?category=women">Women</Link>
          <Link href="/products?category=men">Men</Link>
          <Link href="/products?category=kids">Kids</Link>
        </div>
      </header>

      {/* Hero slider */}
      <section className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative min-h-[520px] overflow-hidden bg-[#DED4C5] sm:min-h-[650px]">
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
              <img
                src={item.image}
                alt={item.label}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#211B16]/75 via-[#211B16]/35 to-transparent" />

              <div className="relative flex min-h-[520px] items-center px-7 py-20 text-white sm:min-h-[650px] sm:px-16 lg:px-24">
                <div className="max-w-2xl">
                  <p className="mb-6 text-[10px] font-semibold tracking-[0.3em] text-[#EAD8BD] sm:text-xs">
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
                    className="mt-9 inline-flex items-center gap-8 bg-[#F8F5EF] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#302820] transition hover:bg-[#D7B995]"
                  >
                    {item.button} <span className="text-lg">↗</span>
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
              onClick={() => setActiveSlide((v) => (v + 1) % slides.length)}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-xl text-white hover:bg-white hover:text-[#302820]"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="px-6 py-20 text-center sm:py-28">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A17A52]">
          WELCOME TO RNS
        </p>
        <h2 className="mx-auto max-w-3xl text-3xl font-light leading-tight sm:text-5xl">
          Style for every day.
          <br />
          <span className="font-serif italic text-[#A17A52]">
            Beauty in every detail.
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#766C60]">
          Discover a thoughtful selection of clothing, accessories and
          everyday favourites, brought together in one place.
        </p>
      </section>

      {/* Category cards */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mb-9 flex items-end justify-between">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17A52]">
              EXPLORE RNS
            </p>
            <h2 className="text-3xl font-light sm:text-4xl">
              Shop by category
            </h2>
          </div>
          <Link href="/products" className="hidden border-b border-[#302820] pb-1 text-xs sm:block">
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
              <div className="relative aspect-[4/5] overflow-hidden bg-[#E8E0D5]">
                <ProductImage src={category.image} alt={category.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 text-white">
                  <h3 className="text-xl font-medium sm:text-2xl">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-wider text-white/80">
                    {category.subtitle}
                  </p>
                  <p className="mt-3 text-xs">Shop collection ↗</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Women's collection */}
      <section className="mx-auto grid max-w-[1440px] px-3 sm:px-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-2 bg-[#E8E0D5] p-2">
          <div className="aspect-[3/4] overflow-hidden">
            <img src={photos.women} alt="Three piece suit flat lay" className="h-full w-full object-cover" />
          </div>
          <div className="aspect-[3/4] overflow-hidden">
            <img src={photos.women2} alt="Handloom clothing flat lay" className="h-full w-full object-cover" />
          </div>
          <div className="col-span-2 aspect-[16/7] overflow-hidden">
            <img src={photos.women4} alt="Embroidered traditional clothing" className="h-full w-full object-cover" />
          </div>
        </div>

        <div className="flex min-h-[430px] flex-col justify-center bg-[#EAE2D7] px-8 py-14 sm:px-14 lg:px-20">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17A52]">
            THE WOMEN'S EDIT
          </p>
          <h2 className="mt-5 text-4xl font-light leading-tight sm:text-5xl">
            Grace in every
            <br />
            <span className="font-serif italic text-[#A17A52]">thread.</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#766C60]">
            Explore Bangladeshi-inspired three-piece suits, sarees, long
            kurtis, abayas, hijabs and beautiful traditional outfits.
          </p>
          <Link
            href="/products?category=women"
            className="mt-8 inline-flex w-fit items-center gap-8 border-b border-[#302820] pb-2 text-[10px] font-semibold uppercase tracking-[0.18em]"
          >
            Shop women's collection ↗
          </Link>
        </div>
      </section>

      {/* Men's collection */}
      <section className="mx-auto grid max-w-[1440px] px-3 pt-3 sm:px-6 md:grid-cols-2">
        <div className="order-2 flex min-h-[430px] flex-col justify-center bg-[#E6DED2] px-8 py-14 sm:px-14 lg:px-20 md:order-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17A52]">
            THE MEN'S EDIT
          </p>
          <h2 className="mt-5 text-4xl font-light leading-tight sm:text-5xl">
            Classic looks.
            <br />
            <span className="font-serif italic text-[#A17A52]">
              Modern living.
            </span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#766C60]">
            Shop traditional panjabis, kurtas, shirts, trousers and
            comfortable everyday clothing.
          </p>
          <Link
            href="/products?category=men"
            className="mt-8 inline-flex w-fit items-center gap-8 border-b border-[#302820] pb-2 text-[10px] font-semibold uppercase tracking-[0.18em]"
          >
            Shop men's collection ↗
          </Link>
        </div>

        <div className="order-1 grid grid-cols-2 gap-2 bg-[#DED4C5] p-2 md:order-2">
          <div className="col-span-2 aspect-[16/9] overflow-hidden">
            <img src={photos.men} alt="White embroidered panjabi flat lay" className="h-full w-full object-cover" />
          </div>
          <div className="aspect-[4/5] overflow-hidden">
            <img src={photos.men2} alt="Terracotta panjabi flat lay" className="h-full w-full object-cover" />
          </div>
          <div className="aspect-[4/5] overflow-hidden">
            <img src={photos.women3} alt="Folded traditional clothing" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Product accessories feature */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mb-9 text-center">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17A52]">
            COMPLETE YOUR LOOK
          </p>
          <h2 className="text-3xl font-light sm:text-4xl">
            The finishing touches
          </h2>
          <p className="mt-3 text-sm text-[#766C60]">
            Beautiful accessories, carefully selected.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { title: "Bags", image: photos.bags, href: "/products?category=bags" },
            { title: "Shoes", image: photos.shoes, href: "/products" },
            { title: "Watches", image: photos.accessories, href: "/products?category=watches" },
            { title: "Perfume", image: photos.perfume, href: "/products?category=perfume" },
          ].map((item) => (
            <Link key={item.title} href={item.href} className="group">
              <div className="aspect-square overflow-hidden bg-[#E8E0D5]">
                <ProductImage src={item.image} alt={item.title} />
              </div>
              <div className="flex justify-between border-b border-[#302820]/15 py-4">
                <h3 className="text-sm font-medium">{item.title}</h3>
                <span>↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest products */}
      <section className="bg-[#EEE8DE] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17A52]">
                SELECTED FOR YOU
              </p>
              <h2 className="text-3xl font-light sm:text-4xl">
                Latest arrivals
              </h2>
              <p className="mt-3 text-sm text-[#766C60]">
                Find something lovely for your collection.
              </p>
            </div>
            <Link href="/products" className="hidden border-b border-[#302820] pb-1 text-xs sm:block">
              Shop all ↗
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="aspect-[3/4] animate-pulse bg-[#DED6CA]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-lg font-light">New favourites are on their way.</p>
              <Link href="/products" className="mt-4 inline-block border-b border-[#302820] pb-1 text-xs">
                Explore products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {products.slice(0, 8).map((product, index) => (
                <Link
                  href={`/products/${product.id}`}
                  key={product.id}
                  className="group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#E2DACE]">
                    <img
                      src={product.imageUrl || [photos.women, photos.men, photos.kids, photos.bags][index % 4]}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 bg-[#F8F5EF] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.15em]">
                      RNS EDIT
                    </span>
                    {product.stock <= 0 && (
                      <span className="absolute bottom-3 left-3 bg-[#302820] px-3 py-2 text-[9px] uppercase tracking-widest text-white">
                        Sold out
                      </span>
                    )}
                  </div>

                  <div className="pt-4">
                    <h3 className="text-sm font-medium group-hover:text-[#A17A52] sm:text-base">
                      {product.name}
                    </h3>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">
                        ৳{Number(product.price).toLocaleString("en-BD")}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-[#887D70]">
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

      {/* Closing banner */}
      <section className="mx-auto max-w-[1440px] px-3 py-16 sm:px-6 sm:py-24">
        <div className="relative flex min-h-[400px] items-center overflow-hidden bg-[#B8A38C]">
          <img
            src={photos.women4}
            alt="Traditional embroidered clothing"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#211B16]/55" />

          <div className="relative max-w-xl px-7 py-16 text-white sm:px-16">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#EAD8BD]">
              THE RNS EXPERIENCE
            </p>
            <h2 className="text-4xl font-light leading-tight sm:text-6xl">
              Discover your
              <br />
              <span className="font-serif italic">everyday elegance.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/85">
              Thoughtful collections, beautiful details and timeless style.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-block bg-[#F8F5EF] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#302820] hover:bg-[#D7B995]"
            >
              Discover RNS ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#302820] px-6 pb-8 pt-16 text-[#F8F5EF] sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-[1440px] gap-12 border-b border-white/15 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link href="/" className="text-4xl font-semibold tracking-[0.2em]">
              RNS<span className="text-[#C6A77E]">.</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              A thoughtful destination for clothing, accessories and
              timeless everyday style.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A77E]">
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
            <h3 className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A77E]">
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
