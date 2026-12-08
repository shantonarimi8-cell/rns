"use client";

import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-[85vh] bg-[#F7F4EC] px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#E9E4D8] bg-white p-6 shadow-lg shadow-[#71896C]/10 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
          RNS Account Recovery
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#343A32]">
          Password Recovery
        </h1>
        <p className="mt-2 text-sm text-[#888C82]">
          Self-service password recovery is not configured. No password has been
          changed. Contact the store administrator through a verified support
          channel for assistance.
        </p>

        <div className="mt-6 flex items-center justify-between text-xs">
          <Link
            href="/login"
            className="font-semibold text-[#71896C] hover:underline"
          >
            ← Back to Login
          </Link>
          <Link
            href="/"
            className="text-[#888C82] hover:text-[#343A32]"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}