"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
  size: string | null;
};

type OrderRecord = {
  id: number;
  status: string;
  paymentMethod: string;
  deviceUsed?: string;
  total: number;
  items: OrderItem[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Could not load orders.");
          return;
        }

        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setError("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <p className="text-gray-600">Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EC] p-4 text-[#343A32] md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-black md:text-4xl">
            My Orders
          </h1>
          <Link
            href="/products"
            className="text-sm text-[#747B6D] underline hover:text-black"
          >
            Continue Shopping
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-white p-6 text-red-600">
            {error}
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="rounded-2xl border border-[#343A32]/15 bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">You have not placed any orders yet.</p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#343A32]/15 bg-white p-5 shadow-sm md:p-6"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-[#343A32]/10 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-black">
                      Order #RNS-{order.id}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-md bg-[#F7F4EC] px-2.5 py-1 font-medium text-[#343A32]">
                        Payment: <strong>{order.paymentMethod}</strong>
                      </span>
                      <span className="rounded-md bg-[#F7F4EC] px-2.5 py-1 font-medium text-[#343A32]">
                        Device: <strong>{order.deviceUsed || "Unknown"}</strong>
                      </span>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                    {order.status}
                  </span>
                </div>

                <div className="divide-y divide-[#343A32]/10 py-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-black">
                          {item.name} × {item.quantity}
                        </span>
                        {item.size && (
                          <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700">
                            {item.size}
                          </span>
                        )}
                      </div>
                      <span className="font-semibold text-black">
                        ৳
                        {Number(item.price * item.quantity).toLocaleString(
                          "en-BD"
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-[#343A32]/10 pt-4">
                  <span className="text-sm font-medium text-gray-600">
                    Total Paid / Payable
                  </span>
                  <span className="text-xl font-bold text-black">
                    ৳{Number(order.total).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}