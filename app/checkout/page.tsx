"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../cart-context";

export default function Checkout() {
  const { cart, createOrder } = useCart();

  const [orderPlaced, setOrderPlaced] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handlePlaceOrder = () => {
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    const newOrderId = createOrder("Cash on Delivery");

    setOrderId(newOrderId);
    setError("");
    setOrderPlaced(true);
  };

  if (cart.length === 0 && !orderPlaced) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-4xl font-bold mb-4">
          Checkout
        </h1>

        <p className="text-gray-600">
          Your cart is empty.
        </p>

        <Link
          href="/products"
          className="inline-block mt-4 underline"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md w-full border rounded-xl p-8 text-center">
          <div className="text-5xl mb-4">🎉</div>

          <h1 className="text-3xl font-bold">
            Order Placed Successfully!
          </h1>

          <p className="text-gray-600 mt-4">
            Thank you for shopping with RNS.
          </p>

          <div className="mt-6 border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Order ID
            </p>

            <p className="text-lg font-bold mt-1">
              {orderId}
            </p>
          </div>

          <p className="mt-4 font-semibold">
            Order Total: ৳{total}
          </p>

          <Link
            href="/orders"
            className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">
        Checkout
      </h1>

      <div className="max-w-2xl">
        <div className="border rounded-xl p-6">
          <h2 className="text-2xl font-semibold mb-6">
            Customer Information
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Delivery Address
              </label>

              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your delivery address"
                rows={4}
                className="w-full border rounded-lg px-4 py-3"
              />
            </div>
          </div>
        </div>

        <div className="border rounded-xl p-6 mt-6">
          <h2 className="text-2xl font-semibold mb-4">
            Payment Method
          </h2>

          <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              name="payment"
              value="cod"
              defaultChecked
            />

            <div>
              <p className="font-semibold">
                Cash on Delivery
              </p>

              <p className="text-sm text-gray-600">
                Pay when your order is delivered.
              </p>
            </div>
          </label>
        </div>

        <div className="border rounded-xl p-6 mt-6">
          <h2 className="text-2xl font-semibold mb-4">
            Order Summary
          </h2>

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex justify-between py-2"
            >
              <span>
                {item.name} × {item.quantity}
              </span>

              <span>
                ৳{item.price * item.quantity}
              </span>
            </div>
          ))}

          <div className="border-t mt-4 pt-4 flex justify-between">
            <span className="text-xl font-semibold">
              Total
            </span>

            <span className="text-xl font-bold">
              ৳{total}
            </span>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-red-600 font-medium">
            {error}
          </p>
        )}

        <button
          onClick={handlePlaceOrder}
          className="mt-6 w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800"
        >
          Place Order
        </button>
      </div>
    </main>
  );
}