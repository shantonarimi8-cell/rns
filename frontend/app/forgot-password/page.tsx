"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [accountType, setAccountType] = useState<"customer" | "admin">("customer");
  const [identifier, setIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleDirectReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanId = identifier.trim();
    if (!cleanId) {
      setError("Please enter your email or account ID.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanId,
          role: accountType,
          password: newPassword,
          directReset: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not reset password.");
        return;
      }

      // Local fallback so login works immediately even across serverless cold starts
      if (typeof window !== "undefined") {
        localStorage.setItem(
          `rns_reset_pwd_${cleanId.toLowerCase()}`,
          newPassword
        );
        localStorage.setItem(
          `rns_reset_role_${cleanId.toLowerCase()}`,
          accountType
        );
      }

      setMessage(
        `Password updated for ${cleanId} (${accountType}). You can now sign in with your new password.`
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[85vh] bg-[#F7F4EC] px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#E9E4D8] bg-white p-6 shadow-lg shadow-[#71896C]/10 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
          RNS Account Recovery
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#343A32]">
          Reset Password
        </h1>
        <p className="mt-2 text-sm text-[#888C82]">
          No email verification required. Enter your account details and set a new
          password directly.
        </p>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleDirectReset} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#454B42]">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType("customer")}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                  accountType === "customer"
                    ? "border-[#91A68C] bg-[#91A68C] text-white"
                    : "border-[#E5E0D5] bg-[#FCFBF8] text-[#454B42]"
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setAccountType("admin")}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                  accountType === "admin"
                    ? "border-[#91A68C] bg-[#91A68C] text-white"
                    : "border-[#E5E0D5] bg-[#FCFBF8] text-[#454B42]"
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#454B42]">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. admin@rns.com or customer@rns.com"
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#454B42]">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#454B42]">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3 text-sm text-[#343A32] outline-none transition focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#91A68C] py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#71896C] disabled:opacity-60"
          >
            {loading ? "Saving Password..." : "SET NEW PASSWORD"}
          </button>
        </form>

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