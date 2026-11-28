"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] || "Account";
  const cleaned = localPart.replace(/[0-9._-]+/g, " ").trim();
  if (!cleaned) return "Account";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      const savedName =
        typeof window !== "undefined"
          ? localStorage.getItem(`rns_user_name_${cleanEmail}`)
          : null;

      const userData = {
        name:
          data?.user?.name ||
          savedName ||
          deriveNameFromEmail(cleanEmail),
        email: data?.user?.email || cleanEmail,
        role: data?.user?.role || (cleanEmail.includes("admin") ? "admin" : "customer"),
      };

      if (typeof window !== "undefined") {
        localStorage.setItem("rns_user", JSON.stringify(userData));
        window.dispatchEvent(new Event("rns-auth-change"));
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[85vh] bg-[#F7F4EC] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-[#E9E4D8] bg-white shadow-lg shadow-[#71896C]/10">
        <div className="grid md:grid-cols-2">
          {/* Left branding section */}
          <section className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-[#E0E9DF] p-8 sm:p-12 md:min-h-[620px]">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-[#C6A56B]/40" />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-[#C6A56B]/40" />
            <div className="absolute right-12 top-28 h-36 w-36 rounded-full border border-[#C6A56B]/30" />

            <div className="relative z-10">
              <Link
                href="/"
                className="font-serif text-4xl font-bold tracking-[0.2em] text-[#343A32]"
              >
                RNS
              </Link>
              <p className="mt-2 text-[10px] font-medium tracking-[0.35em] text-[#8D7954]">
                FASHION & LIFESTYLE
              </p>
            </div>

            <div className="relative z-10 my-10">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
                Welcome back
              </p>
              <h2 className="font-serif text-4xl leading-tight text-[#343A32] sm:text-5xl">
                Your style.
                <br />
                Your story.
                <br />
                Your RNS.
              </h2>
              <p className="mt-6 max-w-xs text-sm leading-7 text-[#687365]">
                Discover beautiful collections and make every moment a little more
                stylish.
              </p>
            </div>

            <p className="relative z-10 text-[10px] tracking-[0.3em] text-[#8D7954]">
              ELEGANCE IN EVERY DETAIL
            </p>
          </section>

          {/* Login form */}
          <section className="flex items-center justify-center px-6 py-12 sm:px-12 md:py-16">
            <div className="w-full max-w-sm">
              <div className="mb-9">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
                  RNS ACCOUNT
                </p>
                <h1 className="font-serif text-4xl text-[#343A32]">Sign in</h1>
                <p className="mt-3 text-sm leading-6 text-[#888C82]">
                  Welcome back! Please enter your details.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-[#454B42]"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#B0B0A8] focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-[#454B42]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3.5 pr-20 text-sm text-[#343A32] outline-none transition placeholder:text-[#B0B0A8] focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#71896C] hover:text-[#52694E]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <div className="mt-2 text-right">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-[#71896C] transition hover:text-[#52694E] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#91A68C] py-4 text-sm font-semibold tracking-wide text-white transition duration-300 hover:bg-[#71896C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "SIGN IN"}
                </button>
              </form>

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-[#EAE5DA]" />
                <span className="text-xs text-[#A5A49B]">NEW TO RNS?</span>
                <div className="h-px flex-1 bg-[#EAE5DA]" />
              </div>

              <Link
                href="/register"
                className="block w-full rounded-xl border border-[#C6A56B] py-3.5 text-center text-sm font-semibold text-[#74613F] transition hover:bg-[#F7F4EC]"
              >
                Create an account
              </Link>

              <p className="mt-8 text-center text-xs text-[#999B92]">
                <Link href="/" className="transition hover:text-[#71896C]">
                  ← Back to RNS store
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}