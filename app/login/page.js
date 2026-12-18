"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { inputCls, btnCls } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: f.get("email"), password: f.get("password") }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Login failed");
    router.push(data.redirect);
    router.refresh();
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-3xl font-semibold">EduManage</h1>
        <p className="mb-6 text-stone-600">Sign in to your dashboard</p>
        <form onSubmit={onSubmit} className="space-y-4 rounded border border-stone-300 bg-white p-6">
          {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          <label className="block text-sm">
            <span className="mb-1 block text-stone-600">Email</span>
            <input name="email" type="email" required className={inputCls} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-stone-600">Password</span>
            <input name="password" type="password" required className={inputCls} />
          </label>
          <button disabled={busy} className={btnCls + " w-full disabled:opacity-60"}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <div className="mt-4 text-xs text-stone-500">
          <p>Demo logins:</p>
          <p>admin@school.com / admin123</p>
          <p>teacher@school.com / teacher123</p>
          <p>student@school.com / student123</p>
        </div>
      </div>
    </div>
  );
}
