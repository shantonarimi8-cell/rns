"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "../cart-context";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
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

function ProductsContent() {
  const { addToCart } = useCart();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProductId, setAddedProductId] = useState<number | null>(
    null
  );

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (category) {
          params.set("category", category);
        }

        if (search) {
          params.set("search", search);
        }

        const query = params.toString();
        const url = query ? `/api/products?${query}` : "/api/products";

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data: Product[] = await response.json();

        setProducts(data);
      } catch (error) {
        console.error(error);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [category, search]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });

    setAddedProductId(product.id);
  };

  let heading = "All Products";

  if (search) {
    heading = `Search results for "${search}"`;
  } else if (category) {
    heading = categoryNames[category] || "Products";
  }

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="mb-8 text-3xl font-bold text-black md:text-4xl">
        {heading}
      </h1>

      {loading && <p className="text-gray-600">Loading products...</p>}

      {error && <p className="font-medium text-red-600">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="text-gray-600">
          {search
            ? "No products found for your search."
            : "No products available in this category yet."}
        </p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="max-w-sm rounded-xl border p-4 shadow-sm"
            >
              <Link href={`/products/${product.id}`}>
                <div className="mb-4 flex h-64 items-center justify-center rounded-lg bg-gray-200">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">Product Image</span>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-black">
                  {product.name}
                </h2>
              </Link>

              <p className="mt-2 text-gray-600">{product.description}</p>

              <p className="mt-3 text-lg font-bold text-black">
                ৳{product.price}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Stock: {product.stock}
              </p>

              <button
                onClick={() => handleAddToCart(product)}
                disabled={product.stock <= 0}
                className="mt-4 w-full rounded-lg bg-black py-3 text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {product.stock <= 0
                  ? "Out of Stock"
                  : addedProductId === product.id
                    ? "Added to Cart ✓"
                    : "Add to Cart"}
              </button>

              <Link
                href="/cart"
                className="mt-4 block text-center text-black underline"
              >
                Go to Cart
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Products() {
  return (
    <Suspense
      fallback={<p className="p-8 text-gray-600">Loading products...</p>}
    >
      <ProductsContent />
    </Suspense>
  );
}