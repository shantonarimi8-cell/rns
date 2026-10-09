"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
};

const categories = [
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
  { name: "Kids", href: "/products?category=kids" },
  { name: "Bracelets", href: "/products?category=bracelets" },
  { name: "Watches", href: "/products?category=watches" },
  { name: "Perfume", href: "/products?category=perfume" },
  { name: "Bags", href: "/products?category=bags" },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();
        if (Array.isArray(data)) {
          setProducts(data.filter((p: Product) => p.isActive));
        }
      } catch (error) {
        console.error("Failed to load products:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  return (
    <main className="bg-white">
      {/* Banner */}
      <section className="bg-gray-100">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center md:py-20">
          <h1 className="text-3xl font-bold text-black md:text-5xl">
            Welcome to RNS
          </h1>
          <p className="mt-3 text-gray-700 md:text-lg">
            Fashion and lifestyle products you can trust.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded bg-black px-6 py-3 font-semibold text-white"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-5 text-xl font-bold text-black">Shop by Category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="rounded border border-gray-200 bg-white px-3 py-5 text-center font-medium text-black hover:bg-gray-50"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="mb-5 text-xl font-bold text-black">Featured Products</h2>

        {loading && <p className="text-gray-700">Loading products...</p>}

        {!loading && products.length === 0 && (
          <p className="text-gray-700">No products found.</p>
        )}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="overflow-hidden rounded border border-gray-200 bg-white hover:shadow-md"
            >
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
                  No image
                </div>
              )}
              <div className="p-3">
                <h3 className="font-medium text-black">{product.name}</h3>
                <p className="mt-1 font-bold text-black">৳{product.price}</p>
                {product.stock > 0 ? (
                  <p className="mt-1 text-sm text-green-600">In Stock</p>
                ) : (
                  <p className="mt-1 text-sm text-red-600">Out of Stock</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}