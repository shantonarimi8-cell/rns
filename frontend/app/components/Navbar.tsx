"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "../cart-context";

const categories = [
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
  { name: "Kids", href: "/products?category=kids" },
  { name: "Bracelets", href: "/products?category=bracelets" },
  { name: "Watches", href: "/products?category=watches" },
  { name: "Perfume", href: "/products?category=perfume" },
  { name: "Bags", href: "/products?category=bags" },
];

type SessionUser = {
  id: number;
  name: string;
  email: string;
};

export default function Navbar() {
  const { cart } = useCart();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();
        setUser(data.user);

        if (data.user) {
          const adminResponse = await fetch("/api/admin/me");
          setIsAdmin(adminResponse.ok);
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    }

    loadUser();
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const text = search.trim();

    if (!text) {
      router.push("/products");
      return;
    }

    router.push(`/products?search=${encodeURIComponent(text)}`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setIsAdmin(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-2xl font-bold text-black">
          RNS
        </Link>

        <form
          onSubmit={handleSearch}
          className="order-3 flex w-full md:order-none md:w-auto md:flex-1 md:px-8"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-l border border-gray-300 px-3 py-2 text-black outline-none"
          />
          <button
            type="submit"
            className="rounded-r px-5 py-2 text-white"
            style={{ backgroundColor: "#9F174F" }}
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm font-medium text-black">
                Hi, {user.name}
              </span>
              {isAdmin && (
                <Link href="/admin" className="text-sm font-semibold text-black">
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm text-black underline"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-black">
                Login
              </Link>
              <Link href="/register" className="text-sm text-black">
                Register
              </Link>
            </>
          )}
          <Link href="/orders" className="text-sm text-black">
            Orders
          </Link>
          <Link href="/cart" className="relative text-sm font-semibold text-black">
            Cart
            <span className="ml-1 rounded-full bg-black px-2 py-0.5 text-xs text-white">
              {totalItems}
            </span>
          </Link>
        </div>
      </div>

      <nav className="border-t border-gray-100">
        <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 py-2 text-sm">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="whitespace-nowrap text-black hover:underline"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}