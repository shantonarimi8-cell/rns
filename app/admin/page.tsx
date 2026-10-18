"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AdminProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  category: string;
};

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/admin/products");

        if (response.status === 403) {
          setDenied(true);
          return;
        }

        if (response.ok) {
          setProducts(await response.json());
        }
      } catch (error) {
        console.error("Failed to load products:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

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
        <h1 className="text-3xl font-bold text-black">Products</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-black px-4 py-2 text-white"
          >
            Add Product
          </Link>
          <Link href="/admin" className="text-black underline">
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm text-black">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t">
                <td className="px-4 py-3">{product.id}</td>
                <td className="px-4 py-3">{product.name}</td>
                <td className="px-4 py-3">{product.category}</td>
                <td className="px-4 py-3">৳{product.price}</td>
                <td className="px-4 py-3">{product.stock}</td>
                <td
                  className={`px-4 py-3 ${
                    product.isActive ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {product.isActive ? "Active" : "Hidden"}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-black underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}