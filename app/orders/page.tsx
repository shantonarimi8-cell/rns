"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

type Order = {
  id: number;
  status: string;
  paymentMethod: string;
  total: number;
  items: OrderItem[];
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch("/api/orders");

        if (response.status === 401) {
          setNeedsLogin(true);
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load orders");
        }

        const data: Order[] = await response.json();
        setOrders(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="mb-8 text-4xl font-bold text-black">My Orders</h1>

      {loading && <p className="text-gray-600">Loading your orders...</p>}

      {!loading && needsLogin && (
        <div>
          <p className="text-gray-600">Please login to see your orders.</p>

          <Link href="/login" className="mt-4 inline-block text-black underline">
            Go to Login
          </Link>
        </div>
      )}

      {!loading && error && (
        <p className="font-medium text-red-600">{error}</p>
      )}

      {!loading && !needsLogin && !error && orders.length === 0 && (
        <div>
          <p className="text-gray-600">You have no orders yet.</p>

          <Link
            href="/products"
            className="mt-4 inline-block text-black underline"
          >
            Start Shopping
          </Link>
        </div>
      )}

      {!loading && !needsLogin && !error && orders.length > 0 && (
        <div className="max-w-2xl space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-black">
                  Order #RNS-{order.id}
                </h2>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-black">
                  {order.status}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between border-b pb-3"
                  >
                    <div>
                      <p className="font-semibold text-black">{item.name}</p>

                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold text-black">
                      ৳{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-black">
                  <span className="font-semibold">Payment:</span>{" "}
                  {order.paymentMethod}
                </p>

                <div className="flex justify-between border-t pt-4">
                  <span className="text-xl font-semibold text-black">Total</span>

                  <span className="text-xl font-bold text-black">
                    ৳{order.total}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}