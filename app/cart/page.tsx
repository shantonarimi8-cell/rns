"use client";

import Link from "next/link";
import { useCart } from "../cart-context";

export default function Cart() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">Your Cart</h1>

      {cart.length === 0 ? (
        <p className="text-gray-600">Your cart is empty.</p>
      ) : (
        <div className="max-w-lg border rounded-xl p-6">
          {cart.map((item) => (
            <div
              key={item.id}
              className="border-b py-4"
            >
              <h2 className="text-xl font-semibold">
                {item.name}
              </h2>

              <p className="text-lg font-bold mt-3">
                ৳{item.price}
              </p>

              <div className="flex items-center gap-3 mt-4">
                <button
                  onClick={() => decreaseQuantity(item.id)}
                  className="w-9 h-9 border rounded-lg text-xl"
                >
                  −
                </button>

                <span className="text-lg font-semibold">
                  {item.quantity}
                </span>

                <button
                  onClick={() => increaseQuantity(item.id)}
                  className="w-9 h-9 border rounded-lg text-xl"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="mt-3 text-red-600 underline"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="mt-6 flex justify-between items-center">
            <span className="text-xl font-semibold">
              Total
            </span>

            <span className="text-2xl font-bold">
              ৳{total}
            </span>
          </div>

          <Link
            href="/checkout"
            className="block mt-6 w-full bg-black text-white text-center py-3 rounded-lg hover:bg-gray-800"
          >
            Proceed to Checkout
          </Link>
        </div>
      )}
    </main>
  );
}