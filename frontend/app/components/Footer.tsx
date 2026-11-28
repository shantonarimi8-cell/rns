"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#343A32] text-[#F7F4EC]">
      {/* Top Multi-Column Section */}
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Customer Care */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-sm font-semibold tracking-wide text-white">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <Link href="/orders" className="transition hover:text-white">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-white">
                  Shopping Cart & Checkout
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition hover:text-white">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-white">
                  Account & Login
                </Link>
              </li>
              <li>
                <Link href="/products" className="transition hover:text-white">
                  Returns & Delivery Info
                </Link>
              </li>
            </ul>
          </div>

          {/* RNS Collections */}
          <div className="lg:col-span-4">
            <h3 className="mb-4 text-sm font-semibold tracking-wide text-white">
              RNS Store
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs text-white/75">
              <Link
                href="/products?category=women"
                className="transition hover:text-white"
              >
                Women Collection
              </Link>
              <Link
                href="/products?category=men"
                className="transition hover:text-white"
              >
                Men Collection
              </Link>
              <Link
                href="/products?category=kids"
                className="transition hover:text-white"
              >
                Kids Collection
              </Link>
              <Link
                href="/products?category=bracelets"
                className="transition hover:text-white"
              >
                Bracelets
              </Link>
              <Link
                href="/products?category=watches"
                className="transition hover:text-white"
              >
                Watches
              </Link>
              <Link
                href="/products?category=perfume"
                className="transition hover:text-white"
              >
                Perfume
              </Link>
              <Link
                href="/products?category=bags"
                className="transition hover:text-white"
              >
                Bags
              </Link>
              <Link href="/products" className="transition hover:text-white">
                Shop All Products
              </Link>
            </div>
          </div>

          {/* Brand & Experience Box */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#2A2F28] p-5 sm:col-span-2 lg:col-span-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-semibold tracking-[0.22em] text-[#E5D6B9]">
                  RNS
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  Everyday Style Made Effortless
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-5 text-white/70">
                  Curated fashion, accessories, watches, fragrances, and
                  everyday essentials delivered across Bangladesh.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 pt-2">
              <Link
                href="/products"
                className="rounded-lg bg-[#F7F4EC] px-4 py-2 text-xs font-semibold text-[#343A32] transition hover:bg-[#C6A56B] hover:text-white"
              >
                Explore Store ↗
              </Link>
              <Link
                href="/checkout"
                className="rounded-lg border border-white/25 px-4 py-2 text-xs font-medium text-white transition hover:border-white hover:bg-white/10"
              >
                Quick Checkout
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Payment Methods & Info Strip */}
      <div className="border-t border-white/10 bg-[#2A2F28]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-5 py-7 sm:px-8 lg:flex-row lg:items-center lg:px-12">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-wide text-white">
              Payment Methods
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#1F513B]">
                CASH ON DELIVERY
              </span>
              <span className="rounded-md bg-[#E2136E] px-2.5 py-1 text-[11px] font-bold text-white">
                bKash
              </span>
              <span className="rounded-md bg-[#F36F21] px-2.5 py-1 text-[11px] font-bold text-white">
                Nagad
              </span>
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-extrabold tracking-tight text-[#1A1F71]">
                VISA
              </span>
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#EB001B]">
                Mastercard
              </span>
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#006FCF]">
                AMEX
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-left text-xs text-white/75 lg:text-right">
            <p className="font-semibold text-white">Verified & Secure Checkout</p>
            <p className="text-[11px] text-white/60">
              Fast order processing & trusted local payment options
            </p>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10 bg-[#232721] px-5 py-4 text-[11px] text-white/60 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RNS. All rights reserved.</p>
          <p>MADE FOR YOUR EVERYDAY STYLE.</p>
        </div>
      </div>
    </footer>
  );
}