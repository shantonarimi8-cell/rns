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
        const raw = await res.text();
        let data: unknown;
        try {
          data = raw ? JSON.parse(raw) : [];
        } catch {
          setError("API returned HTML instead of JSON. Check BACKEND_URL on Vercel.");
          return;
        }

        if (!res.ok) {
          const errObj = data as { error?: string };
          setError(errObj?.error || "Could not load orders.");
          return;
        }

        setOrders(Array.isArray(data) ? (data as OrderRecord[]) : []);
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
          <h1 className="text-3xl font-bold text-black md:text-4xl">My Orders</h1>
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
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#343A32]/15 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <p className="text-sm font-bold text-black">Order #RNS-{order.id}</p>
                    <p className="text-xs text-gray-500">
                      Status: {order.status} · Payment: {order.paymentMethod}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-black">
                    ৳{Number(order.total).toLocaleString("en-BD")}
                  </p>
                </div>
                <div className="mt-3 space-y-1 text-sm">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.name} × {item.quantity}
                        {item.size ? ` (${item.size})` : ""}
                      </span>
                      <span>৳{(Number(item.price) * Number(item.quantity)).toLocaleString("en-BD")}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
