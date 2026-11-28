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
  { label: "Total Products", key: "productCount" as const, icon: "◈" },
  { label: "Total Orders", key: "orderCount" as const, icon: "¤" },
  { label: "Total Customers", key: "userCount" as const, icon: "™" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch("/api/admin/stats", { cache: "no-store" });
        const raw = await response.text();
        let data: { error?: string } & Partial<Stats> = {};
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch {
          throw new Error("API returned HTML instead of JSON. Check BACKEND_URL on Vercel.");
        }
        if (!response.ok) {
          throw new Error(data.error || "Could not load dashboard data.");
        }
        setStats(data as Stats);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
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
            <h1 className="mt-2 font-serif text-4xl text-[#343A32]">Overview</h1>
            <p className="mt-2 text-sm text-[#85877E]">
              Welcome to your store management dashboard.
            </p>
          </div>
          <Link
            href="/"
            className="w-fit rounded-xl border border-[#D8DDCE] bg-white px-5 py-3 text-sm font-semibold text-[#53644F] transition hover:bg-[#E8EFE8]"
          >
            Back to Store
          </Link>
        </header>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.key}
              className="rounded-2xl border border-[#E6E1D6] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#85877E]">
                <span>{card.label}</span>
                <span>{card.icon}</span>
              </div>
              <p className="mt-4 text-3xl font-bold text-[#343A32]">
                {loading ? "..." : stats?.[card.key] ?? 0}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-[#E6E1D6] bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#85877E]">
            Total Revenue
          </p>
          <p className="mt-2 text-3xl font-bold text-[#343A32]">
            {loading ? "..." : `৳${(stats?.revenue ?? 0).toLocaleString("en-BD")}`}
          </p>
          <p className="mt-2 text-xs text-[#85877E]">
            Revenue currently shows the total of all recorded orders.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link
            href="/admin/products"
            className="rounded-2xl border border-[#D8DDCE] bg-white p-5 transition hover:bg-[#F1F5EE]"
          >
            <p className="font-semibold text-[#343A32]">Products</p>
            <p className="mt-1 text-sm text-[#85877E]">Manage store products.</p>
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-2xl border border-[#D8DDCE] bg-white p-5 transition hover:bg-[#F1F5EE]"
          >
            <p className="font-semibold text-[#343A32]">Orders</p>
            <p className="mt-1 text-sm text-[#85877E]">View and process customer orders.</p>
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-2xl border border-[#D8DDCE] bg-white p-5 transition hover:bg-[#F1F5EE]"
          >
            <p className="font-semibold text-[#343A32]">Add Product</p>
            <p className="mt-1 text-sm text-[#85877E]">Create a new product listing.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
