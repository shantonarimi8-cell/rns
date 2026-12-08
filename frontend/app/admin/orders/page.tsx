"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

type AdminOrder = {
  id: number;
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: string;
  status: string;
  total: number;
  items: OrderItem[];
};

const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [message, setMessage] = useState("");

  async function loadOrders() {
    try {
      const response = await fetch("/api/admin/orders");

      if (response.status === 403) {
        setDenied(true);
        return;
      }

      if (response.ok) {
        setOrders(await response.json());
      }
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, status: string) => {
    setMessage("");

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Failed to update status");
      }

      await loadOrders();
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  if (loading) {
    return <p className="p-8 text-gray-600">Loading...</p>;
  }

  if (denied) {
    return (
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <h1 className="mb-2 text-3xl font-bold text-black">Access denied</h1>
        <p className="text-gray-600">You must be an admin to view this page.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-black">Orders</h1>
        <Link href="/admin" className="text-black underline">
          Back to Dashboard
        </Link>
      </div>

      {message && <p className="mb-4 font-medium text-red-600">{message}</p>}

      {orders.length === 0 && <p className="text-gray-600">No orders yet.</p>}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-black">
                Order #RNS-{order.id}
              </h2>

              <select
                value={order.status}
                disabled={order.status === "Cancelled"}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                className="rounded border border-gray-300 px-3 py-2 text-black disabled:bg-gray-100"
              >
                {STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                    disabled={
                      status === "Cancelled" && order.status !== "Processing"
                    }
                  >
                    {status}
                  </option>
                ))}
              </select>
            </div>
            {order.status !== "Processing" && order.status !== "Cancelled" && (
              <p className="mt-2 text-xs text-gray-600">
                Cancellation is only available while an order is Processing.
              </p>
            )}

            <div className="mt-3 text-sm text-black">
              <p>
                <span className="font-semibold">Customer:</span>{" "}
                {order.customerName} ({order.customerPhone})
              </p>
              <p>
                <span className="font-semibold">Address:</span> {order.address}
              </p>
              <p>
                <span className="font-semibold">Payment:</span>{" "}
                {order.paymentMethod}
              </p>
            </div>

            <ul className="mt-3 space-y-1 text-sm text-black">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>৳{item.price * item.quantity}</span>
                </li>
              ))}
            </ul>

            <p className="mt-3 border-t pt-3 text-right font-bold text-black">
              Total: ৳{order.total}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}