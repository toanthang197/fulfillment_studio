"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@fulfillment/ui";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Admin</p>
            <h1 className="text-2xl font-semibold text-white">Fulfillment order dashboard</h1>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">{children}</div>
    </div>
  );
}
