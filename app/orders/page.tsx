"use client";

import Link from "next/link";
import { useCart } from "../cart-context";

export default function Orders() {
  const { orders } = useCart();

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div>
          <p className="text-gray-600">
            You have no orders yet.
          </p>

          <Link
            href="/products"
            className="inline-block mt-4 underline"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="max-w-2xl space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border rounded-xl p-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">
                  Order #{order.id}
                </h2>

                <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">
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
                      <p className="font-semibold">
                        {item.name}
                      </p>

                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold">
                      ৳{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                <p>
                  <span className="font-semibold">
                    Payment:
                  </span>{" "}
                  {order.payment}
                </p>

                <div className="flex justify-between border-t pt-4">
                  <span className="text-xl font-semibold">
                    Total
                  </span>

                  <span className="text-xl font-bold">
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