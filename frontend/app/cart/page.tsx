"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "../cart-context";

export default function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    setBuyNowSelection,
  } = useCart();
  const [stockByProductId, setStockByProductId] = useState<Map<number, number> | null>(
    null
  );
  const [stockError, setStockError] = useState("");

  useEffect(() => {
    let active = true;

    async function refreshStock() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Could not refresh product stock.");
        }

        const data: unknown = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Product stock response was invalid.");
        }

        const stockMap = new Map<number, number>();
        for (const value of data) {
          if (!value || typeof value !== "object") {
            throw new Error("Product stock response was invalid.");
          }

          const product = value as { id?: unknown; stock?: unknown };
          const id = Number(product.id);
          const stock = Number(product.stock);
          if (
            !Number.isSafeInteger(id) ||
            id < 1 ||
            !Number.isSafeInteger(stock) ||
            stock < 0
          ) {
            throw new Error("Product stock response was invalid.");
          }

          stockMap.set(id, stock);
        }

        if (active) {
          setStockByProductId(stockMap);
          setStockError("");
        }
      } catch (error) {
        console.error("Failed to refresh cart stock:", error);
        if (active) {
          setStockError(
            "Current stock could not be refreshed. Availability will be confirmed when you place the order."
          );
        }
      }
    }

    void refreshStock();
    return () => {
      active = false;
    };
  }, []);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#F7F4EC] p-4 text-[#343A32] md:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-end justify-between">
          <h1 className="text-3xl font-bold text-black md:text-4xl">
            Your Cart
          </h1>
          <Link
            href="/products"
            className="text-sm text-[#747B6D] underline hover:text-black"
          >
            Continue Shopping
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-[#343A32]/15 bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">Your cart is empty.</p>
            <Link
              href="/products"
              className="mt-5 inline-block rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#343A32]/15 bg-white p-6 shadow-sm">
            {stockError && (
              <p
                role="status"
                className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
              >
                {stockError}
              </p>
            )}

            <div className="divide-y divide-[#343A32]/10">
              {cart.map((item) => {
                const availableStock =
                  stockByProductId !== null
                    ? stockByProductId.get(item.id) ?? 0
                    : item.stock;
                const productQuantity = cart
                  .filter((cartItem) => cartItem.id === item.id)
                  .reduce((sum, cartItem) => sum + cartItem.quantity, 0);
                const atStockLimit =
                  availableStock !== undefined &&
                  productQuantity >= availableStock;
                const exceedsStock =
                  availableStock !== undefined &&
                  productQuantity > availableStock;

                return (
                  <div
                    key={`${item.id}-${item.size || "default"}`}
                    className="flex flex-col justify-between gap-4 py-4 first:pt-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-16 shrink-0 rounded-lg border border-[#343A32]/10 object-cover bg-[#F7F4EC]"
                        />
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-semibold text-black">
                            {item.name}
                          </h2>
                          {item.size && (
                            <span className="rounded-md border border-[#343A32]/20 bg-[#F7F4EC] px-2 py-0.5 text-xs font-semibold text-[#343A32]">
                              {item.size}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-gray-600">
                          Unit Price: ৳{Number(item.price).toLocaleString("en-BD")}
                        </p>
                        <p className="mt-1 text-sm font-bold text-black">
                          Subtotal: ৳
                          {Number(item.price * item.quantity).toLocaleString("en-BD")}
                        </p>
                        {availableStock !== undefined && (
                          <p
                            role={
                              exceedsStock || availableStock === 0
                                ? "alert"
                                : "status"
                            }
                            className={`mt-1 text-xs ${
                              exceedsStock || availableStock === 0
                                ? "font-medium text-red-700"
                                : "text-gray-600"
                            }`}
                          >
                            {availableStock === 0
                              ? "This product is no longer available."
                              : exceedsStock
                                ? `Your cart has ${productQuantity}, but only ${availableStock} are available. Reduce the quantity to continue.`
                                : atStockLimit
                                  ? `Maximum available stock reached (${availableStock}).`
                                  : `${availableStock} available in total.`}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id, item.size)}
                          aria-label="Decrease quantity"
                          className="h-9 w-9 rounded-lg border text-lg font-medium text-black hover:bg-gray-100"
                        >
                          −
                        </button>

                        <span className="w-8 text-center font-semibold text-black">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            increaseQuantity(item.id, item.size, availableStock)
                          }
                          disabled={atStockLimit}
                          aria-label="Increase quantity"
                          className="h-9 w-9 rounded-lg border text-lg font-medium text-black hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id, item.size)}
                        className="text-sm font-medium text-red-600 underline hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#343A32]/15 pt-5">
              <span className="text-xl font-semibold text-black">Total</span>
              <span className="text-2xl font-bold text-black">
                ৳{Number(total).toLocaleString("en-BD")}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setBuyNowSelection(null)}
              className="mt-6 block w-full rounded-lg bg-black py-3.5 text-center font-semibold text-white transition hover:bg-gray-800"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}