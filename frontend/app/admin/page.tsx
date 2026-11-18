
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Stats = {
  productCount: number;
  orderCount: number;
  userCount: number;
  revenue: number;
};

const cards = [
  {
    label: "Total Products",
    key: "productCount" as const,
    icon: "▦",
  },
  {
    label: "Total Orders",
    key: "orderCount" as const,
    icon: "▤",
  },
  {
    label: "Total Customers",
    key: "userCount" as const,
    icon: "♙",
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch("/api/admin/stats", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load dashboard data.");
        }

        setStats(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F4EC] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        <header className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
              RNS ADMINISTRATION
            </p>
            <h1 className="mt-2 font-serif text-4xl text-[#343A32]">
              Overview
            </h1>
            <p className="mt-2 text-sm text-[#85877E]">
              Welcome to your store management dashboard.
            </p>
          </div>

          <Link
            href="/"
            className="w-fit rounded-xl border border-[#D8DDCE] bg-white px-5 py-3 text-sm font-semibold text-[#53644F] transition hover:bg-[#E8EFE8]"
          >
            Visit Store ↗
          </Link>
        </header>

        <section className="mb-9 rounded-3xl bg-[#E0E9DF] p-7 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71896C]">
            STORE OVERVIEW
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#343A32] sm:text-4xl">
            Your store, all in one place.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#687565]">
            Monitor your store performance and manage products and customer
            orders from your admin panel.
          </p>
        </section>

        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A18450]">
            PERFORMANCE
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#343A32]">
            Store Statistics
          </h2>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
            <p className="mt-2 text-xs">
              Check your admin login and stats API.
            </p>
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <div
                  key={card.key}
                  className="rounded-2xl border border-[#EAE5DA] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#85877E]">
                      {card.label}
                    </p>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0E9DF] text-xl text-[#536B50]">
                      {card.icon}
                    </span>
                  </div>

                  <p className="mt-5 text-3xl font-semibold text-[#343A32]">
                    {loading ? "..." : stats?.[card.key] ?? 0}
                  </p>
                </div>
              ))}

              <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#85877E]">
                    Total Revenue
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0E9DF] text-xl text-[#536B50]">
                    ৳
                  </span>
                </div>

                <p className="mt-5 text-3xl font-semibold text-[#343A32]">
                  {loading
                    ? "..."
                    : `৳${(stats?.revenue ?? 0).toLocaleString("en-BD")}`}
                </p>
              </div>
            </section>

            <p className="mt-3 text-xs text-[#99998E]">
              Revenue currently shows the total of all recorded orders.
            </p>
          </>
        )}

        <section className="mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A18450]">
            QUICK ACTIONS
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#343A32]">
            Manage Your Store
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Link
              href="/admin/products"
              className="rounded-2xl border border-[#EAE5DA] bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-2xl text-[#536B50]">▦</span>
              <h3 className="mt-4 font-serif text-xl text-[#343A32]">
                Products
              </h3>
              <p className="mt-2 text-sm text-[#85877E]">
                View and manage your product catalogue.
              </p>
            </Link>

            <Link
              href="/admin/orders"
              className="rounded-2xl border border-[#EAE5DA] bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-2xl text-[#536B50]">▤</span>
              <h3 className="mt-4 font-serif text-xl text-[#343A32]">
                Orders
              </h3>
              <p className="mt-2 text-sm text-[#85877E]">
                View and process customer orders.
              </p>
            </Link>

            <Link
              href="/admin/products/new"
              className="rounded-2xl border border-[#EAE5DA] bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-2xl text-[#536B50]">+</span>
              <h3 className="mt-4 font-serif text-xl text-[#343A32]">
                Add Product
              </h3>
              <p className="mt-2 text-sm text-[#85877E]">
                Add a new item to your store.
              </p>
            </Link>
          </div>
        </section>

        <footer className="mt-12 border-t border-[#E5E0D5] pt-6 text-center">
          <p className="text-xs tracking-[0.15em] text-[#A3A397]">
            RNS ADMIN PANEL · STORE MANAGEMENT
          </p>
        </footer>

      </div>
    </div>
  );
}
