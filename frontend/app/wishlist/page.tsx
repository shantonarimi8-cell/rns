"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "../cart-context";

type WishlistProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
  imageUrl: string | null;
};

export default function WishlistPage() {
  const { addToCart } = useCart();

  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [stockError, setStockError] = useState("");

  useEffect(() => {
    async function loadWishlist() {
      try {
        const response = await fetch("/api/wishlist");

        if (response.status === 401) {
          setNeedsLogin(true);
          return;
        }

        if (response.ok) {
          setItems(await response.json());
        }
      } catch (error) {
        console.error("Failed to load wishlist:", error);
      } finally {
        setLoading(false);
      }
    }

    loadWishlist();
  }, []);

  const handleRemove = async (productId: number) => {
    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (response.ok) {
        setItems((current) => current.filter((item) => item.id !== productId));
      }
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const handleAddToCart = (item: WishlistProduct) => {
    const added = addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      stock: item.stock,
    });

    if (!added) {
      setStockError(
        `Only ${item.stock} of ${item.name} are available. Reduce the quantity in your cart before adding more.`
      );
      return;
    }

    setStockError("");
    setAddedId(item.id);
  };

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="mb-8 text-4xl font-bold text-black">My Wishlist</h1>

      {stockError && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {stockError}
        </p>
      )}

      {loading && <p className="text-gray-600">Loading your wishlist...</p>}

      {!loading && needsLogin && (
        <div>
          <p className="text-gray-600">Please login to see your wishlist.</p>

          <Link href="/login" className="mt-4 inline-block text-black underline">
            Go to Login
          </Link>
        </div>
      )}

      {!loading && !needsLogin && items.length === 0 && (
        <div>
          <p className="text-gray-600">Your wishlist is empty.</p>

          <Link
            href="/products"
            className="mt-4 inline-block text-black underline"
          >
            Start Shopping
          </Link>
        </div>
      )}

      {!loading && !needsLogin && items.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border p-4 shadow-sm">
              <Link href={`/products/${item.id}`}>
                <div className="mb-4 flex h-56 items-center justify-center rounded-lg bg-gray-200">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">Product Image</span>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-black">
                  {item.name}
                </h2>
              </Link>

              <p className="mt-2 text-lg font-bold text-black">৳{item.price}</p>

              {item.stock > 0 ? (
                <p className="mt-1 text-sm text-green-600">In Stock</p>
              ) : (
                <p className="mt-1 text-sm text-red-600">Out of Stock</p>
              )}

              <button
                onClick={() => handleAddToCart(item)}
                disabled={item.stock <= 0}
                className="mt-4 w-full rounded-lg bg-black py-3 text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {addedId === item.id ? "Added to Cart ✓" : "Add to Cart"}
              </button>

              <button
                onClick={() => handleRemove(item.id)}
                className="mt-3 w-full rounded-lg border border-gray-300 py-3 text-black"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}