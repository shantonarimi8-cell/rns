"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type AdminProduct = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  categoryId: number;
};

type Category = {
  id: number;
  name: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    Number.isInteger(value.id) &&
    typeof value.name === "string"
  );
}

function isAdminProduct(value: unknown): value is AdminProduct {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    typeof value.price === "number" &&
    Number.isInteger(value.stock) &&
    Number(value.stock) >= 0 &&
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

export default function AdminProductEditPage() {
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/admin/products/${id}`, {
          cache: "no-store",
        });
        const data = await readJsonResponse(response);

        if (!response.ok) {
          throw new Error(
            getApiError(data) ??
              (response.status === 403
                ? "You are not authorized to edit products."
                : `Unable to load product (HTTP ${response.status}).`)
          );
        }

        if (!isAdminProduct(data)) {
          throw new Error("The product response was invalid.");
        }

        if (!cancelled) {
          setProduct(data);
          setName(data.name);
          setDescription(data.description ?? "");
          setPrice(String(data.price));
          setStock(String(data.stock));
          setImageUrl(data.imageUrl ?? "");
          setIsActive(data.isActive);
          setCategoryId(String(data.categoryId));
        }
      } catch (loadError) {
        console.error("Failed to load admin product:", loadError);
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load product. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoriesError("");

      try {
        const response = await fetch("/api/categories", {
          cache: "no-store",
        });
        const data = await readJsonResponse(response);

        if (!response.ok) {
          throw new Error(
            getApiError(data) ??
              `Unable to load categories (HTTP ${response.status}).`
          );
        }

        if (!Array.isArray(data) || !data.every(isCategory)) {
          throw new Error("The category response was invalid.");
        }

        if (!cancelled) {
          setCategories(data);
          if (data.length === 0) {
            setCategoriesError(
              "No categories are available. The product's current category will be retained."
            );
          }
        }
      } catch (loadError) {
        console.error("Failed to load product categories:", loadError);
        if (!cancelled) {
          setCategories([]);
          setCategoriesError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load categories. The current category will be retained."
          );
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!product) return;

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    if (stock.trim() === "") {
      setError("Stock is required. Enter 0 or a positive whole number.");
      return;
    }

    const numericStock = Number(stock);
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError("Stock must be 0 or a positive whole number.");
      return;
    }

    if (!categoryId || !Number.isInteger(Number(categoryId))) {
      setError("Please choose a category.");
      return;
    }

    const numericCategoryId = Number(categoryId);
    setSaving(true);

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description,
          price: numericPrice,
          stock: numericStock,
          imageUrl,
          isActive,
          categoryId: numericCategoryId,
        }),
      });
      const data = await readJsonResponse(response);

      if (!response.ok) {
        setError(
          getApiError(data) ??
            (response.status === 403
              ? "You are not authorized to update products."
              : `Unable to update product (HTTP ${response.status}).`)
        );
        return;
      }

      if (!isRecord(data) || data.id !== product.id) {
        setError("The server returned an invalid update response.");
        return;
      }

      setProduct({
        ...product,
        name: name.trim(),
        description: description || null,
        price: numericPrice,
        stock: numericStock,
        imageUrl: imageUrl || null,
        isActive,
        categoryId: numericCategoryId,
      });
      setSuccess("Product updated successfully.");
    } catch (saveError) {
      console.error("Failed to update admin product:", saveError);
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none focus:border-[#91A68C]";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F4EC] p-8">
        <p className="mx-auto max-w-3xl text-sm text-[#687365]">
          Loading product...
        </p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F7F4EC] p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#E5E0D5] bg-white p-8">
          <h1 className="font-serif text-3xl text-[#343A32]">
            Unable to edit product
          </h1>
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error || "Product could not be loaded."}
          </p>
          <Link
            href="/admin/products"
            className="mt-6 inline-block text-sm font-semibold text-[#536B50] underline"
          >
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EC] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
              RNS ADMINISTRATION
            </p>
            <h1 className="font-serif text-4xl text-[#343A32]">
              Edit Product
            </h1>
            <p className="mt-2 text-sm text-[#85877E]">
              Product #{product.id} · Category #{product.categoryId}
            </p>
          </div>
          <Link
            href="/admin/products"
            className="shrink-0 rounded-xl border border-[#D8DDCE] bg-white px-4 py-3 text-sm font-semibold text-[#53644F] transition hover:bg-[#E8EFE8]"
          >
            Back
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-sm sm:p-8"
        >
          <div>
            <label
              htmlFor="product-name"
              className="mb-2 block text-sm font-medium text-[#454B42]"
            >
              Product name
            </label>
            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="mb-2 block text-sm font-medium text-[#454B42]"
            >
              Category
            </label>
            {categoriesLoading && (
              <p role="status" className="mb-2 text-xs text-[#85877E]">
                Loading categories...
              </p>
            )}
            <select
              id="product-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className={inputClass}
              disabled={categoriesLoading || categories.length === 0}
              required
            >
              <option value="">Select a category</option>
              {categoryId &&
                !categories.some(
                  (category) => String(category.id) === categoryId
                ) && (
                  <option value={categoryId}>
                    Current category #{categoryId}
                  </option>
                )}
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categoriesError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {categoriesError}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-price"
                className="mb-2 block text-sm font-medium text-[#454B42]"
              >
                Price (৳)
              </label>
              <input
                id="product-price"
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label
                htmlFor="product-stock"
                className="mb-2 block text-sm font-medium text-[#454B42]"
              >
                Stock
              </label>
              <input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className={inputClass}
                required
              />
              <p className="mt-1 text-xs text-[#85877E]">
                Enter 0 or a positive whole number.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="product-image"
              className="mb-2 block text-sm font-medium text-[#454B42]"
            >
              Image URL (optional)
            </label>
            <input
              id="product-image"
              type="text"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="product-description"
              className="mb-2 block text-sm font-medium text-[#454B42]"
            >
              Description
            </label>
            <textarea
              id="product-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-3 text-sm font-medium text-[#454B42]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="h-4 w-4 accent-[#71896C]"
            />
            Product is active
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-xl bg-[#EAF0E6] px-4 py-3 text-sm text-[#536B50]"
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-[#91A68C] py-3.5 text-sm font-semibold text-white transition hover:bg-[#71896C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
