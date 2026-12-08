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
    subtitle: "Pay in cash after receiving your order at your doorstep.",
    badge: "Most Popular",
  },
  {
    id: "bkash",
    title: "bKash",
    subtitle: "Complete payment with your bKash number and Transaction ID (TrxID).",
    badge: "Mobile Wallet",
  },
  {
    id: "nagad",
    title: "Nagad",
    subtitle: "Complete payment with your Nagad number and Transaction ID (TrxID).",
    badge: "Mobile Wallet",
  },
  {
    id: "card",
    title: "Debit / Credit Card",
    subtitle: "Pay securely using Visa, Mastercard, or bank card.",
    badge: "Card",
  },
];

function PaymentLogo({ method }: { method: PaymentMethodId }) {
  if (method === "bkash") {
    return (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#E2136E]/25 bg-[#E2136E]/10 px-2.5 text-xs font-extrabold tracking-tight text-[#E2136E]">
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
          <path d="M3 6.5L13.5 9.5L11.2 15.5L3 6.5Z" fill="#E2136E" />
          <path d="M13.5 9.5L21 8.5L16.5 14.5L11.2 15.5L13.5 9.5Z" fill="#B50E57" />
          <path d="M11.2 15.5L16.5 14.5L14.2 19.5L11.2 15.5Z" fill="#F44993" />
        </svg>
        <span>bKash</span>
      </span>
    );
  }

  if (method === "nagad") {
    return (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#F36F21]/25 bg-[#F36F21]/10 px-2.5 text-xs font-extrabold tracking-tight text-[#E25812]">
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3C7.2 3 3.5 6.4 3.5 10.8C3.5 15.4 8.2 19.3 12 21.5C15.8 19.3 20.5 15.4 20.5 10.8C20.5 6.4 16.8 3 12 3Z"
            fill="#F36F21"
          />
          <path
            d="M8.5 13.5L10.5 8.5L13.5 13.5L15.5 8.5"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Nagad</span>
      </span>
    );
  }

  if (method === "cod") {
    return (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#2E6F40]/25 bg-[#2E6F40]/10 px-2.5 text-xs font-bold tracking-tight text-[#235732]">
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
        <span>COD</span>
      </span>
    );
  }

  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#343A32]/20 bg-[#343A32]/10 px-2.5 text-xs font-bold tracking-tight text-[#343A32]">
      <svg
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
      <span>CARD</span>
    </span>
  );
}

function formatBdt(amount: number): string {
  return `BDT ${Number(amount || 0).toLocaleString("en-BD")}`;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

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
    <section className="rounded-2xl border border-[#E2DDCF] bg-white shadow-sm shadow-[#52694E]/5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E5DA] px-5 py-4 sm:px-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52694E]">
            PAYMENT METHOD
          </p>
          <h2 className="mt-0.5 font-serif text-xl text-[#343A32] sm:text-2xl">
            How would you like to pay?
          </h2>
        </div>

        <div className="rounded-xl border border-[#D9DECF] bg-[#F4F1E8] px-3.5 py-2 text-right">
          <span className="block text-[11px] font-medium text-[#64695F]">
            Total Payable
          </span>
          <span className="text-base font-bold text-[#46563C]">
            {formatBdt(totalAmount)}
          </span>
        </div>
      </div>

      <div className="divide-y divide-[#E9E5DA]">
        {PAYMENT_OPTIONS.map((option) => {
          const isSelected = value.method === option.id;

          return (
            <div
              key={option.id}
              className={`transition-colors ${
                isSelected ? "bg-[#F1F3ED]" : "bg-white hover:bg-[#F7F8F4]"
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelectMethod(option.id)}
                aria-pressed={isSelected}
                className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#59694B] sm:px-6"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      isSelected
                        ? "border-[#52694E] bg-[#52694E]"
                        : "border-[#7D8477] bg-white"
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <PaymentLogo method={option.id} />
                      <span className="text-sm font-bold text-[#343A32] sm:text-base">
                        {option.title}
                      </span>
                      <span className="rounded-md bg-[#E2E8DC] px-2 py-0.5 text-[11px] font-semibold text-[#46563C]">
                        {option.badge}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-5 text-[#5E6759] sm:text-[13px]">
                      {option.subtitle}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-xs font-semibold text-[#46563C] sm:text-sm">
                  {formatBdt(totalAmount)}
                </span>
              </button>

              {isSelected && (
                <div className="border-t border-dashed border-[#D9DECF] bg-[#F7F8F4] px-5 py-4 sm:px-6 sm:pl-14">
                  {option.id === "cod" && (
                    <div className="rounded-xl border border-[#D9DECF] bg-white p-4 text-xs leading-6 text-[#343A32] sm:text-sm">
                      <p className="font-semibold text-[#343A32]">
                        No advance payment required. Pay{" "}
                        <strong className="text-[#343A32]">
                          {formatBdt(totalAmount)}
                        </strong>{" "}
                        in cash when your order is delivered.
                      </p>
                    </div>
                  )}

                  {(option.id === "bkash" || option.id === "nagad") && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[#D9DECF] bg-white p-3.5 text-xs leading-6 text-[#343A32]">
                        <p className="font-bold text-[#343A32]">
                          {option.title} Payment Instructions:
                        </p>
                        <ol className="mt-1 list-decimal space-y-1 pl-4 text-[#5E6759]">
                          <li>
                            Send{" "}
                            <strong className="text-[#343A32]">
                              {formatBdt(totalAmount)}
                            </strong>{" "}
                            to merchant number{" "}
                            <strong className="text-[#343A32]">
                              {merchantNumber}
                            </strong>{" "}
                            using your {option.title} app or USSD menu.
                          </li>
                          <li>
                            Enter your{" "}
                            <strong className="text-[#343A32]">
                              {option.title} number
                            </strong>{" "}
                            and{" "}
                            <strong className="text-[#343A32]">
                              Transaction ID (TrxID)
                            </strong>{" "}
                            below.
                          </li>
                        </ol>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                            Your {option.title} Number
                          </label>
                          <input
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={value.mobileNumber || ""}
                            onChange={(e) =>
                              updateField("mobileNumber", e.target.value)
                            }
                            className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                            Transaction ID (TrxID)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 9XK4L2P8"
                            value={value.transactionId || ""}
                            onChange={(e) =>
                              updateField(
                                "transactionId",
                                e.target.value.toUpperCase()
                              )
                            }
                            className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm uppercase text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {option.id === "card" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={value.cardHolderName || ""}
                          onChange={(e) =>
                            updateField("cardHolderName", e.target.value)
                          }
                          className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                          Card Number
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={19}
                          placeholder="1234 5678 9012 3456"
                          value={value.cardNumber || ""}
                          onChange={(e) =>
                            updateField(
                              "cardNumber",
                              formatCardNumber(e.target.value)
                            )
                          }
                          className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                          Expiry Date (MM/YY)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          placeholder="MM/YY"
                          value={value.expiry || ""}
                          onChange={(e) =>
                            updateField("expiry", formatExpiry(e.target.value))
                          }
                          className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#41483D]">
                          CVV
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="123"
                          value={value.cvv || ""}
                          onChange={(e) =>
                            updateField(
                              "cvv",
                              e.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          className="w-full rounded-xl border border-[#C9CEBF] bg-white px-3.5 py-2.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#73796D] focus:border-[#59694B] focus:ring-2 focus:ring-[#59694B]/20"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
