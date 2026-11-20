"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../cart-context";
import PaymentMethodSelector, {
  PaymentDetails,
} from "../components/PaymentMethodSelector";

const PAYMENT_LABEL_MAP: Record<PaymentDetails["method"], string> = {
  cod: "Cash on Delivery",
  bkash: "bKash",
  nagad: "Nagad",
  card: "Debit / Credit Card",
};

export default function Checkout() {
  const { cart, setCart } = useCart();

  const [orderPlaced, setOrderPlaced] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [payment, setPayment] = useState<PaymentDetails>({
    method: "cod",
  });

  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [placedTotal, setPlacedTotal] = useState(0);
  const [placedMethodLabel, setPlacedMethodLabel] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handlePlaceOrder = async () => {
    setNeedsLogin(false);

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

    if (payment.method === "bkash" || payment.method === "nagad") {
      if (!payment.mobileNumber?.trim()) {
        setError(
          `Please enter your ${PAYMENT_LABEL_MAP[payment.method]} mobile number.`
        );
        return;
      }

      if (!payment.transactionId?.trim()) {
        setError("Please enter your Transaction ID (TrxID).");
        return;
      }
    }

    if (payment.method === "card") {
      const cleanCardNumber = (payment.cardNumber || "").replace(/\s+/g, "");
      if (!payment.cardHolderName?.trim()) {
        setError("Please enter the cardholder name.");
        return;
      }
      if (cleanCardNumber.length < 12) {
        setError("Please enter a valid card number.");
        return;
      }
      if (!payment.expiry?.trim() || !payment.cvv?.trim()) {
        setError("Please enter card expiry date and CVV.");
        return;
      }
    }

    setError("");
    setLoading(true);

    const paymentLabel = PAYMENT_LABEL_MAP[payment.method];

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          address: address.trim(),
          paymentMethod: paymentLabel,
          paymentDetails:
            payment.method === "cod"
              ? { method: "cod" }
              : payment.method === "card"
                ? {
                    method: "card",
                    cardHolderName: payment.cardHolderName?.trim(),
                    cardLast4: (payment.cardNumber || "")
                      .replace(/\s+/g, "")
                      .slice(-4),
                    expiry: payment.expiry?.trim(),
                  }
                : {
                    method: payment.method,
                    mobileNumber: payment.mobileNumber?.trim(),
                    transactionId: payment.transactionId?.trim().toUpperCase(),
                  },
          items: cart.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            ...(item.size ? { size: item.size } : {}),
          })),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setNeedsLogin(true);
        setError("Please login to place your order.");
        return;
      }

      if (!response.ok) {
        setError(data.error || "Failed to place order.");
        return;
      }

      setPlacedTotal(data.total ?? total);
      setPlacedMethodLabel(paymentLabel);
      setOrderId(`RNS-${data.id}`);
      setCart([]);
      setOrderPlaced(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !orderPlaced) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="mb-4 text-4xl font-bold text-black">Checkout</h1>

        <p className="text-gray-600">Your cart is empty.</p>

        <Link href="/products" className="mt-4 inline-block text-black underline">
          Continue Shopping
        </Link>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="w-full max-w-md rounded-xl border bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-5xl">🎉</div>

          <h1 className="text-3xl font-bold text-black">
            Order Placed Successfully!
          </h1>

          <p className="mt-4 text-gray-600">Thank you for shopping with RNS.</p>

          <div className="mt-6 rounded-lg border p-4">
            <p className="text-sm text-gray-500">Order ID</p>

            <p className="mt-1 text-lg font-bold text-black">{orderId}</p>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            Payment Method:{" "}
            <span className="font-semibold text-black">{placedMethodLabel}</span>
          </p>

          <p className="mt-2 font-semibold text-black">
            Order Total: ৳{placedTotal.toLocaleString("en-BD")}
          </p>

          <Link
            href="/orders"
            className="mt-6 inline-block rounded-lg bg-black px-6 py-3 text-white"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="mb-8 text-4xl font-bold text-black">Checkout</h1>

      <div className="max-w-2xl">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-semibold text-black">
            Customer Information
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block font-medium text-black">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border px-4 py-3 text-black"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-black">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full rounded-lg border px-4 py-3 text-black"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-black">
                Delivery Address
              </label>

              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your delivery address"
                rows={4}
                className="w-full rounded-lg border px-4 py-3 text-black"
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <PaymentMethodSelector
            totalAmount={total}
            value={payment}
            onChange={setPayment}
          />
        </div>

        <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-black">
            Order Summary
          </h2>

          {cart.map((item) => (
            <div
              key={`${item.id}-${item.size || "default"}`}
              className="flex items-center justify-between gap-2 py-2 text-black"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {item.name} × {item.quantity}
                </span>
                {item.size && (
                  <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700">
                    {item.size}
                  </span>
                )}
              </div>

              <span>৳{(item.price * item.quantity).toLocaleString("en-BD")}</span>
            </div>
          ))}

          <div className="mt-4 flex justify-between border-t pt-4">
            <span className="text-xl font-semibold text-black">Total</span>

            <span className="text-xl font-bold text-black">
              ৳{total.toLocaleString("en-BD")}
            </span>
          </div>
        </div>

        {error && (
          <p className="mt-4 font-medium text-red-600">
            {error}{" "}
            {needsLogin && (
              <Link href="/login" className="font-semibold underline">
                Go to Login
              </Link>
            )}
          </p>
        )}

        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-black py-3 text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {loading
            ? "Placing order..."
            : `Place Order · ৳${total.toLocaleString("en-BD")}`}
        </button>
      </div>
    </main>
  );
}