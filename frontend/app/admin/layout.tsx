
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    label: "Overview",
    href: "/admin",
    icon: "⌂",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: "▦",
  },
  {
    label: "Add Product",
    href: "/admin/products/new",
    icon: "+",
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: "▤",
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#F7F4EC] md:flex">

      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-[#E5E0D5] bg-[#F1F0E8] md:flex md:flex-col">

        <div className="border-b border-[#E1DED3] px-7 py-8">
          <h1 className="font-serif text-3xl font-semibold tracking-wide text-[#343A32]">
            RNS
          </h1>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-[#A18450]">
            ADMIN PANEL
          </p>
        </div>

        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.2em] text-[#A19F91]">
            MAIN MENU
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    (item.href === "/admin/products" &&
                      pathname.startsWith("/admin/products/") &&
                      pathname !== "/admin/products/new");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-[#DCE6D8] text-[#40583D]"
                      : "text-[#74796E] hover:bg-[#E7E9DF] hover:text-[#40583D]"
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg text-xl">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[#E1DED3] p-5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#74796E] transition hover:bg-[#E7E9DF] hover:text-[#40583D]"
          >
            <span className="text-lg">↗</span>
            Visit Store
          </Link>
        </div>
      </aside>

      {/* Mobile Menu */}
      <div className="border-b border-[#E5E0D5] bg-[#F1F0E8] px-4 py-4 md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#343A32]">
              RNS
            </h1>
            <p className="text-[9px] font-semibold tracking-[0.2em] text-[#A18450]">
              ADMIN PANEL
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg border border-[#D8DDCE] px-3 py-2 text-xs text-[#53644F]"
          >
            Visit Store ↗
          </Link>
        </div>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          {menuItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  (item.href === "/admin/products" &&
                    pathname.startsWith("/admin/products/") &&
                    pathname !== "/admin/products/new");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-lg px-4 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-[#DCE6D8] text-[#40583D]"
                    : "bg-white text-[#74796E]"
                }`}
              >
                {item.icon} {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Page Content */}
      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
