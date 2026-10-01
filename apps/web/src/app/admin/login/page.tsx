"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { BrandImage } from "@/components/brand/brand-image";

const KOINONIA_LOGO_PATH = "/brand/koinonia-logo.png";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        setError(
          response.status === 429
            ? "Too many attempts. Try again shortly."
            : "Invalid email or password.",
        );
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface flex min-h-screen items-center justify-center px-4 py-10">
      <div className="border-outline-variant/40 bg-surface-container-low w-full max-w-md rounded-2xl border p-8 shadow-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandImage
            src={KOINONIA_LOGO_PATH}
            alt="Koinonia"
            width={56}
            height={56}
            className="h-14 w-14"
          />
          <h1 className="font-display-md text-display-md text-on-surface mt-4 font-bold">
            GA Hub Admin
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
            Campaign intelligence and technical operations
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {error && (
            <p
              className="font-body-sm text-body-sm text-secondary border-secondary/30 bg-secondary-container/20 rounded-lg border px-3 py-2"
              role="alert"
            >
              {error}
            </p>
          )}
          <div>
            <label
              htmlFor="email"
              className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="font-body-md text-body-md border-outline-variant/50 bg-surface h-12 w-full rounded-lg border px-3"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="font-body-md text-body-md border-outline-variant/50 bg-surface h-12 w-full rounded-lg border px-3"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed h-12 w-full rounded-lg font-bold uppercase tracking-wider disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="font-body-sm text-body-sm text-on-surface-variant mt-6 text-center">
          <Link href="/" className="text-secondary underline-offset-2 hover:underline">
            Back to public Hub
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="bg-surface min-h-screen" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
