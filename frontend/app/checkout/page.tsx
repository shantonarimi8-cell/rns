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
  const {
    cart,
    setCart,
    buyNowSelection,
    setBuyNowSelection,
  } = useCart();
  const checkoutItems = buyNowSelection ?? cart;
  const isBuyNowCheckout = buyNowSelection !== null;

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

  const total = checkoutItems.reduce(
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
          items: checkoutItems.map((item) => ({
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
      if (isBuyNowCheckout) {
        setBuyNowSelection(null);
      } else {
        setCart([]);
      }
      setOrderPlaced(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkoutItems.length === 0 && !orderPlaced) {
    return (
      <main className="min-h-[70vh] bg-[#F4F1E8] px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E2DDCF] bg-white px-6 py-12 text-center shadow-lg shadow-[#52694E]/5 sm:px-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8EDE3] text-[#52694E]">
            <svg aria-hidden="true" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#665638]">RNS CHECKOUT</p>
          <h1 className="mt-2 font-serif text-3xl text-[#343A32] sm:text-4xl">Your cart is waiting</h1>
          <p className="mt-3 text-sm leading-6 text-[#64695F]">Add a few pieces to your cart, and they’ll be ready for checkout here.</p>
          <Link
            href="/products"
            className="mt-7 inline-flex rounded-xl bg-[#59694B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#46563C] focus:outline-none focus:ring-2 focus:ring-[#59694B] focus:ring-offset-2"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F4F1E8] px-4 py-12 sm:py-16">
        <section className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E2DDCF] bg-white shadow-xl shadow-[#52694E]/10">
          <div className="bg-[#E8EDE3] px-6 py-10 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#59694B] text-white shadow-md shadow-[#52694E]/20">
              <svg aria-hidden="true" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
              </svg>
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#665638]">RNS ORDER CONFIRMATION</p>
            <h1 className="mt-2 font-serif text-3xl text-[#343A32] sm:text-4xl">
              Order placed successfully
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#4F594B]">
              Thank you for shopping with RNS. We’ve received your order.
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <div className="rounded-2xl border border-[#D9DECF] bg-[#F7F8F4] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64695F]">Order reference</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#343A32]">{orderId}</p>
              <div className="mt-5 grid gap-4 border-t border-[#D9DECF] pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-[#64695F]">Payment method</p>
                  <p className="mt-1 text-sm font-semibold text-[#343A32]">{placedMethodLabel}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#64695F]">Order total</p>
                  <p className="mt-1 text-lg font-bold text-[#46563C]">
                    ৳{placedTotal.toLocaleString("en-BD")}
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/orders"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#59694B] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#46563C] focus:outline-none focus:ring-2 focus:ring-[#59694B] focus:ring-offset-2"
            >
              View My Orders
            </Link>
            <Link
              href="/products"
              className="mt-3 flex w-full items-center justify-center rounded-xl border border-[#A18450] px-6 py-3 text-sm font-semibold text-[#665638] transition hover:bg-[#F4F1E8] focus:outline-none focus:ring-2 focus:ring-[#A18450] focus:ring-offset-2"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F1E8] px-4 py-8 text-[#343A32] sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#665638]">RNS / CHECKOUT</p>
          <h1 className="mt-2 font-serif text-4xl text-[#343A32] sm:text-5xl">Checkout</h1>
          <p className="mt-2 text-sm text-[#64695F]">
            {isBuyNowCheckout
              ? "Buy Now checkout: this purchase is separate from your saved cart."
              : "Cart checkout: review your order and enter your delivery details."}
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)] lg:gap-8">
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#E2DDCF] bg-white p-5 shadow-sm shadow-[#52694E]/5 sm:p-7">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52694E]">DELIVERY</p>
                <h2 className="mt-1 font-serif text-2xl text-[#343A32] sm:text-3xl">Customer information</h2>
                <p className="mt-2 text-sm text-[#64695F]">Where should we deliver your order?</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#41483D]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#D1CCBF] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#41483D]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full rounded-xl border border-[#D1CCBF] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#41483D]">
                    Delivery Address
                  </label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    rows={4}
                    className="w-full resize-y rounded-xl border border-[#D1CCBF] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                  />
                </div>
              </div>
            </section>

            <PaymentMethodSelector
              totalAmount={total}
              value={payment}
              onChange={setPayment}
            />
          </div>

          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border border-[#E2DDCF] bg-white p-5 shadow-sm shadow-[#52694E]/5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#52694E]">
                {isBuyNowCheckout ? "BUY NOW SELECTION" : "CART CHECKOUT"}
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#343A32]">Order summary</h2>

              <div className="mt-5 divide-y divide-[#E9E5DA]">
                {checkoutItems.map((item) => (
                  <div
                    key={`${item.id}-${item.size || "default"}`}
                    className="flex items-start justify-between gap-4 py-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium leading-5 text-[#343A32]">{item.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64695F]">
                        <span>Qty {item.quantity}</span>
                        {item.size && (
                          <span className="rounded-md bg-[#E8EDE3] px-2 py-0.5 font-semibold text-[#46563C]">
                            {item.size}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-[#343A32]">
                      ৳{(item.price * item.quantity).toLocaleString("en-BD")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-[#D9DECF] pt-5">
                <span className="text-base font-semibold text-[#41483D]">Total</span>
                <span className="text-2xl font-bold text-[#46563C]">
                  ৳{total.toLocaleString("en-BD")}
                </span>
              </div>

              {error && (
                <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                  {error}{" "}
                  {needsLogin && (
                    <Link href="/login" className="font-semibold underline">
                      Go to Login
                    </Link>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={loading}
                className="mt-6 w-full rounded-xl bg-[#59694B] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#46563C] focus:outline-none focus:ring-2 focus:ring-[#59694B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#92988A]"
              >
                {loading
                  ? "Placing order..."
                  : `Place Order · ৳${total.toLocaleString("en-BD")}`}
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-[#64695F]">Review your order details before placing your order.</p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}