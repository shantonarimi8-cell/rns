"use client";

import { useState } from "react";

export type PaymentMethodId = "cod" | "bkash" | "nagad" | "card";

export type PaymentDetails = {
  method: PaymentMethodId;
  mobileNumber?: string;
  transactionId?: string;
  cardHolderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
};

type PaymentMethodSelectorProps = {
  totalAmount: number;
  value: PaymentDetails;
  onChange: (details: PaymentDetails) => void;
};

const PAYMENT_OPTIONS: {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    id: "cod",
    title: "Cash on Delivery",
    subtitle: "Pay with cash when your order arrives at your doorstep.",
    badge: "Popular",
  },
  {
    id: "bkash",
    title: "bKash",
    subtitle: "Send money / merchant payment & enter your TrxID.",
    badge: "Mobile Wallet",
  },
  {
    id: "nagad",
    title: "Nagad",
    subtitle: "Instant mobile payment via Nagad account.",
    badge: "Mobile Wallet",
  },
  {
    id: "card",
    title: "Debit / Credit Card",
    subtitle: "Visa, Mastercard or local bank cards.",
    badge: "Card",
  },
];

export default function PaymentMethodSelector({
  totalAmount,
  value,
  onChange,
}: PaymentMethodSelectorProps) {
  const [merchantNumber] = useState("01700-000000");

  const handleSelectMethod = (method: PaymentMethodId) => {
    onChange({
      ...value,
      method,
    });
  };

  const updateField = (field: keyof PaymentDetails, fieldValue: string) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  return (
    <div className="rounded-2xl border border-[#343A32]/15 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-[#343A32]/10 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#71896C]">
            CHECKOUT PAYMENT
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#343A32]">
            Select Payment Method
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#747B6D]">Payable Total</p>
          <p className="text-lg font-bold text-[#343A32]">
            ৳{Number(totalAmount).toLocaleString("en-BD")}
          </p>
        </div>
      </div>

      {/* Payment Method Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {PAYMENT_OPTIONS.map((option) => {
          const isSelected = value.method === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelectMethod(option.id)}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-[#343A32] bg-[#F7F4EC] ring-1 ring-[#343A32]"
                  : "border-[#343A32]/15 bg-white hover:border-[#343A32]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#343A32]">
                  {option.title}
                </span>
                <span className="rounded-full bg-[#E0E9DF] px-2.5 py-0.5 text-[10px] font-medium text-[#343A32]">
                  {option.badge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#747B6D]">
                {option.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Dynamic Fields Based on Selected Method */}
      <div className="mt-6 rounded-xl bg-[#F7F4EC] p-4 sm:p-5">
        {value.method === "cod" && (
          <div className="space-y-1.5 text-sm text-[#343A32]">
            <p className="font-semibold">Cash on Delivery Selected</p>
            <p className="text-xs leading-5 text-[#747B6D]">
              কোনো অগ্রিম পেমেন্ট লাগছে না। ডেলিভারি ম্যান পণ্য বুঝিয়ে দেওয়ার
              সময় ৳{Number(totalAmount).toLocaleString("en-BD")} ক্যাশে পরিশোধ
              করবেন।
            </p>
          </div>
        )}

        {(value.method === "bkash" || value.method === "nagad") && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[#343A32]/10 bg-white p-3 text-xs leading-5 text-[#343A32]">
              <p className="font-semibold uppercase">
                {value.method === "bkash" ? "bKash" : "Nagad"} Payment Instructions
              </p>
              <p className="mt-1 text-[#747B6D]">
                Send Money / Payment করুন{" "}
                <span className="font-semibold text-[#343A32]">
                  {merchantNumber}
                </span>{" "}
                নম্বরে। Amount:{" "}
                <span className="font-semibold text-[#343A32]">
                  ৳{Number(totalAmount).toLocaleString("en-BD")}
                </span>
                । এরপর নিচে আপনার নম্বর ও Transaction ID দিন।
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                  Your {value.method === "bkash" ? "bKash" : "Nagad"} Number
                </label>
                <input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={value.mobileNumber || ""}
                  onChange={(e) => updateField("mobileNumber", e.target.value)}
                  className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none focus:border-[#343A32]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                  Transaction ID (TrxID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 9XK4L2P8"
                  value={value.transactionId || ""}
                  onChange={(e) =>
                    updateField("transactionId", e.target.value.toUpperCase())
                  }
                  className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm uppercase text-[#343A32] outline-none focus:border-[#343A32]"
                />
              </div>
            </div>
          </div>
        )}

        {value.method === "card" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                Cardholder Name
              </label>
              <input
                type="text"
                placeholder="Full name on card"
                value={value.cardHolderName || ""}
                onChange={(e) => updateField("cardHolderName", e.target.value)}
                className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none focus:border-[#343A32]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                Card Number
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={19}
                placeholder="1234 5678 9012 3456"
                value={value.cardNumber || ""}
                onChange={(e) => updateField("cardNumber", e.target.value)}
                className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none focus:border-[#343A32]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                Expiry Date (MM/YY)
              </label>
              <input
                type="text"
                maxLength={5}
                placeholder="08/29"
                value={value.expiry || ""}
                onChange={(e) => updateField("expiry", e.target.value)}
                className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none focus:border-[#343A32]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#343A32]">
                CVV
              </label>
              <input
                type="password"
                maxLength={4}
                placeholder="123"
                value={value.cvv || ""}
                onChange={(e) => updateField("cvv", e.target.value)}
                className="w-full rounded-lg border border-[#343A32]/20 bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none focus:border-[#343A32]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}