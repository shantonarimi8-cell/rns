"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Stats = {
  productCount: number;
  orderCount: number;
  userCount: number;
  revenue: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch("/api/admin/stats");

        if (response.status === 403) {
          setDenied(true);
          return;
        }

        if (response.ok) {
          setStats(await response.json());
        }
      } catch (error) {
        console.error("Failed to load stats:", error);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return <p className="p-8 text-gray-600">Loading...</p>;
  }

  if (denied) {
    return (
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <h1 className="mb-2 text-3xl font-bold text-black">Access denied</h1>
        <p className="text-gray-600">You must be an admin to view this page.</p>
        <Link href="/login" className="mt-4 inline-block text-black underline">
          Go to Login
        </Link>
      </main>
    );
  }

  const cards = [
    { label: "Products", value: stats?.productCount ?? 0 },
    { label: "Orders", value: stats?.orderCount ?? 0 },
    { label: "Customers", value: stats?.userCount ?? 0 },
    { label: "Revenue", value: `৳${stats?.revenue ?? 0}` },
  ];

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="mb-8 text-3xl font-bold text-black">Admin Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border p-5">
            <p className="text-sm text-gray-600">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-black">{card.value}</p>
          </div>
        ))}
      </div>
    </main>
  );
}