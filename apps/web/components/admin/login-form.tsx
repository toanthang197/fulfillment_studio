"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@fulfillment/ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(data?.message ?? "Login failed");
      setLoading(false);
      return;
    }

    router.push("/admin/orders");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">Admin email</label>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
          placeholder="admin@example.com"
          required
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
          placeholder="••••••••"
          required
        />
      </div>
      {message ? <p className="text-sm text-rose-300">{message}</p> : null}
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Signing in..." : "Sign in to admin"}
      </Button>
    </form>
  );
}
