
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type AdminProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  category: string;
};

type EditableProduct = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEditableProduct(value: unknown): value is EditableProduct {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    typeof value.price === "number" &&
    Number.isInteger(value.stock) &&
    (typeof value.imageUrl === "string" || value.imageUrl === null) &&
    typeof value.isActive === "boolean" &&
    Number.isInteger(value.categoryId)
  );
}

async function readJsonResponse(response: Response): Promise<unknown> {
  if (!response.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

function getApiError(data: unknown): string | null {
  if (isRecord(data) && typeof data.error === "string") {
    return data.error;
  }

  return null;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [deactivatingProductId, setDeactivatingProductId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/admin/products");

        if (response.status === 401 || response.status === 403) {
          setDenied(true);
          return;
        }

        if (!response.ok) {
          setError("Unable to load products. Please try again.");
          return;
        }

        const data = await response.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load products:", error);
        setError("Something went wrong while loading products.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const handleDeactivateProduct = async (product: AdminProduct) => {
    if (!product.isActive || deactivatingProductId !== null) return;

    const confirmed = window.confirm(
      `Deactivate "${product.name}"? It will be hidden from the storefront, but existing order and wishlist records will be kept. You can reactivate it from Edit Product.`
    );
    if (!confirmed) return;

    setDeactivatingProductId(product.id);
    setActionError("");
    setActionSuccess("");

    try {
      const currentResponse = await fetch(
        `/api/admin/products/${product.id}`,
        { cache: "no-store" }
      );
      const currentData = await readJsonResponse(currentResponse);

      if (!currentResponse.ok) {
        throw new Error(
          getApiError(currentData) ??
            `Unable to load product (HTTP ${currentResponse.status}).`
        );
      }

      if (!isEditableProduct(currentData) || currentData.id !== product.id) {
        throw new Error("The product response was invalid.");
      }

      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: currentData.name,
          description: currentData.description ?? "",
          price: currentData.price,
          stock: currentData.stock,
          imageUrl: currentData.imageUrl ?? "",
          isActive: false,
          categoryId: currentData.categoryId,
        }),
      });
      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          getApiError(data) ?? `Unable to deactivate product (HTTP ${response.status}).`
        );
      }

      if (!isRecord(data) || data.id !== product.id) {
        throw new Error("The server returned an invalid update response.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((currentProduct) =>
          currentProduct.id === product.id
            ? { ...currentProduct, isActive: false }
            : currentProduct
        )
      );
      setActionSuccess(
        `"${product.name}" was deactivated. Its order and wishlist records were not deleted.`
      );
    } catch (deactivationError) {
      console.error("Failed to deactivate admin product:", deactivationError);
      setActionError(
        deactivationError instanceof Error
          ? deactivationError.message
          : "Unable to deactivate product. Please try again."
      );
    } finally {
      setDeactivatingProductId(null);
    }
  };

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        String(product.id).includes(search);

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStatus =
        status === "All" ||
        (status === "Active" && product.isActive) ||
        (status === "Hidden" && !product.isActive) ||
        (status === "Low Stock" && product.stock > 0 && product.stock <= 5) ||
        (status === "Out of Stock" && product.stock <= 0);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, category, status]);

  const activeCount = products.filter((p) => p.isActive).length;
  const hiddenCount = products.length - activeCount;
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= 5
  ).length;
  const outOfStockCount = products.filter((p) => p.stock <= 0).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F4EC] p-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-10 w-56 rounded-lg bg-[#E0E9DF]" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-28 rounded-2xl bg-white" />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  if (denied) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4EC] p-6">
        <div className="max-w-md rounded-3xl border border-[#E5E0D5] bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F4E8E5] text-2xl text-red-600">
            !
          </div>
          <h1 className="font-serif text-3xl text-[#343A32]">
            Access Denied
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            You need administrator permission to view this page.
          </p>
          <Link
            href="/login"
            className="mt-7 inline-block rounded-xl bg-[#91A68C] px-7 py-3 font-semibold text-white hover:bg-[#71896C]"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EC] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
              RNS ADMINISTRATION
            </p>
            <h1 className="font-serif text-4xl text-[#343A32]">
              Products
            </h1>
            <p className="mt-2 text-sm text-[#85877E]">
              Manage your store inventory and product catalogue.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded-xl border border-[#D8DDCE] bg-white px-5 py-3 text-sm font-semibold text-[#53644F] transition hover:bg-[#E8EFE8]"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/products/new"
              className="rounded-xl bg-[#91A68C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#71896C]"
            >
              + Add Product
            </Link>
          </div>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Total Products",
              value: products.length,
              icon: "▦",
              color: "bg-[#E0E9DF]",
            },
            {
              label: "Active Products",
              value: activeCount,
              icon: "✓",
              color: "bg-[#EAF0E6]",
            },
            {
              label: "Low Stock",
              value: lowStockCount,
              icon: "!",
              color: "bg-[#F5EDDC]",
            },
            {
              label: "Out of Stock",
              value: outOfStockCount,
              icon: "○",
              color: "bg-[#F4E8E5]",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#85877E] sm:text-sm">
                  {item.label}
                </p>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg text-[#536B50] ${item.color}`}
                >
                  {item.icon}
                </span>
              </div>
              <p className="mt-4 text-3xl font-semibold text-[#343A32]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Product table */}
        <section className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-sm">

          <div className="border-b border-[#EEEAE1] p-5 sm:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-2xl text-[#343A32]">
                  Product Inventory
                </h2>
                <p className="mt-1 text-xs text-[#999B92]">
                  {filteredProducts.length} products found
                </p>
              </div>
            </div>

            {/* Search and filters */}
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or ID..."
                className="rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none focus:border-[#91A68C] sm:col-span-1"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none focus:border-[#91A68C]"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Categories" : item}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none focus:border-[#91A68C]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Hidden">Hidden</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          {actionError && (
            <p
              role="alert"
              className="mx-5 mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6"
            >
              {actionError}
            </p>
          )}
          {actionSuccess && (
            <p
              role="status"
              className="mx-5 mt-4 rounded-xl bg-[#EAF0E6] px-4 py-3 text-sm text-[#536B50] sm:mx-6"
            >
              {actionSuccess}
            </p>
          )}

          {error ? (
            <div className="p-10 text-center text-sm text-red-600">
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0E9DF] text-3xl text-[#71896C]">
                ▦
              </div>
              <h3 className="font-serif text-2xl text-[#343A32]">
                No products found
              </h3>
              <p className="mt-2 text-sm text-[#999B92]">
                Try another search or add a new product.
              </p>
              <Link
                href="/admin/products/new"
                className="mt-5 inline-block rounded-xl bg-[#91A68C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#71896C]"
              >
                Add Your First Product
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#F5F6F0] text-xs uppercase tracking-wider text-[#788273]">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Product ID</th>
                    <th className="px-6 py-4 font-semibold">Product Name</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">Stock</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EDE5]">
                  {filteredProducts.map((product) => {
                    const lowStock =
                      product.stock > 0 && product.stock <= 5;

                    return (
                      <tr
                        key={product.id}
                        className="transition hover:bg-[#FAFAF6]"
                      >
                        <td className="px-6 py-5 text-[#999B92]">
                          #{product.id}
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold text-[#343A32]">
                            {product.name}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-[#F1F3EC] px-3 py-1.5 text-xs font-medium text-[#64735F]">
                            {product.category}
                          </span>
                        </td>

                        <td className="px-6 py-5 font-semibold text-[#343A32]">
                          ৳{Number(product.price).toLocaleString("en-BD")}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`font-semibold ${
                              product.stock <= 0
                                ? "text-red-600"
                                : lowStock
                                ? "text-amber-600"
                                : "text-[#536B50]"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              product.isActive
                                ? "bg-[#E8F0E5] text-[#56734F]"
                                : "bg-[#F4E8E5] text-[#A45E52]"
                            }`}
                          >
                            {product.isActive ? "Active" : "Hidden"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="inline-block rounded-lg border border-[#D8DDCE] px-3 py-2 text-xs font-semibold text-[#536B50] transition hover:bg-[#E8EFE8]"
                          >
                            Edit Product
                          </Link>
                          {product.isActive && (
                            <button
                              type="button"
                              onClick={() => handleDeactivateProduct(product)}
                              disabled={deactivatingProductId !== null}
                              title="Hide from the storefront without deleting related records"
                              className="ml-2 inline-block rounded-lg border border-[#E8C9C4] px-3 py-2 text-xs font-semibold text-[#A45E52] transition hover:bg-[#F4E8E5] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {deactivatingProductId === product.id
                                ? "Deactivating..."
                                : "Deactivate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-[#EEEAE1] bg-[#FCFBF8] px-5 py-4">
            <p className="text-xs text-[#999B92]">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>
        </section>

        {/* Footer note */}
        <p className="mt-6 text-center text-xs tracking-wide text-[#A3A397]">
          RNS ADMIN PANEL · PRODUCT MANAGEMENT
        </p>
      </div>
    </main>
  );
}
