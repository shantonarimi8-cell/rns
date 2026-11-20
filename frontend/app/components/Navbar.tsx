"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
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
  role?: string;
};

export default function Navbar() {
  const { cart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const loadUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      const sessionUser: SessionUser | null = data.user ?? null;
      setUser(sessionUser);

      if (sessionUser) {
        if (sessionUser.role === "admin") {
          setIsAdmin(true);
          return;
        }
        try {
          const adminResponse = await fetch("/api/admin/me", {
            cache: "no-store",
          });
          setIsAdmin(adminResponse.ok);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error("Failed to load user:", error);
      setUser(null);
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser, pathname]);

  useEffect(() => {
    const handleFocus = () => {
      loadUser();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadUser]);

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
    <header className="w-full overflow-x-hidden border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-4 md:flex-nowrap">
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap text-xl font-bold text-black sm:text-2xl"
        >
          RNS
        </Link>

        <form
          onSubmit={handleSearch}
          className="order-3 flex w-full md:order-none md:mx-4 md:w-auto md:flex-1"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="min-w-0 w-full rounded-l border border-gray-300 px-3 py-2 text-sm text-black outline-none sm:text-base"
          />
          <button
            type="submit"
            className="shrink-0 whitespace-nowrap rounded-r px-4 py-2 text-sm font-medium text-white sm:px-5"
            style={{ backgroundColor: "#9F174F" }}
          >
            Search
          </button>
        </form>

        <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap sm:gap-4">
          {user ? (
            <>
              <span className="max-w-[120px] truncate text-xs font-medium text-black sm:max-w-[160px] sm:text-sm">
                Hi, {user.name}
              </span>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="text-xs font-semibold text-black hover:underline sm:text-sm"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-black underline sm:text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs text-black hover:underline sm:text-sm"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-xs text-black hover:underline sm:text-sm"
              >
                Register
              </Link>
            </>
          )}

          <Link
            href="/orders"
            className="text-xs text-black hover:underline sm:text-sm"
          >
            Orders
          </Link>

          <Link
            href="/cart"
            className="relative flex items-center text-xs font-semibold text-black sm:text-sm"
          >
            <span>Cart</span>
            <span className="ml-1 rounded-full bg-black px-2 py-0.5 text-[11px] text-white sm:text-xs">
              {totalItems}
            </span>
          </Link>
        </div>
      </div>

      <nav className="border-t border-gray-100">
        <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-3 py-2 text-xs sm:gap-6 sm:px-4 sm:text-sm">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="shrink-0 whitespace-nowrap text-black hover:underline"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}