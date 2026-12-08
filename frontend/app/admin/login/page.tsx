"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError =
          data && typeof data === "object" && "error" in data
            ? data.error
            : null;
        setError(
          typeof apiError === "string"
            ? apiError
            : "Admin login failed. Please try again."
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E5E0D5] bg-[#FCFBF8] px-4 py-3.5 text-sm text-[#343A32] outline-none transition placeholder:text-[#B0B0A8] focus:border-[#91A68C] focus:ring-2 focus:ring-[#91A68C]/20";

  return (
    <main className="min-h-[85vh] bg-[#F7F4EC] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-[#E9E4D8] bg-white shadow-lg shadow-[#71896C]/10">
        <div className="grid md:grid-cols-2">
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
                STORE MANAGEMENT
              </p>
            </div>

            <div className="relative z-10 my-10">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
                Authorized access
              </p>
              <h2 className="font-serif text-4xl leading-tight text-[#343A32] sm:text-5xl">
                Admin Portal
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-[#687365]">
                Sign in to manage store products, orders, and day-to-day
                operations.
              </p>
            </div>

            <p className="relative z-10 text-[10px] tracking-[0.3em] text-[#8D7954]">
              RNS ADMINISTRATION
            </p>
          </section>

          <section className="flex items-center justify-center px-6 py-12 sm:px-12 md:py-16">
            <div className="w-full max-w-sm">
              <div className="mb-9">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#A18450]">
                  ADMINISTRATOR ACCESS
                </p>
                <h1 className="font-serif text-4xl text-[#343A32]">
                  Admin Login
                </h1>
                <p className="mt-3 text-sm leading-6 text-[#888C82]">
                  Enter your administrator credentials to continue.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-sm font-medium text-[#454B42]"
                  >
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@example.com"
                    autoComplete="username"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-2 block text-sm font-medium text-[#454B42]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className={`${inputClass} pr-20`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#71896C] transition hover:text-[#52694E]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#91A68C] py-4 text-sm font-semibold tracking-wide text-white transition duration-300 hover:bg-[#71896C] focus:outline-none focus:ring-2 focus:ring-[#71896C] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "SIGNING IN..." : "ADMIN SIGN IN"}
                </button>
              </form>

              <p className="mt-8 text-center text-xs leading-5 text-[#999B92]">
                Access is restricted to authorized RNS administrators.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
