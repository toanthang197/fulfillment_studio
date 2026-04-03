"use client";

import { useState } from "react";
import type { OrderRecord, OrderStatus } from "@fulfillment/types";
import { Button } from "@fulfillment/ui";

const statusOptions: OrderStatus[] = [
  "new",
  "in_review",
  "approved",
  "in_production",
  "shipped",
  "completed",
  "cancelled"
];

export function OrderDetailClient({ orderId, initialStatus, initialNotes }: { orderId: string; initialStatus: OrderStatus; initialNotes?: string }) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    setMessage(null);

    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes })
    });

    const data = (await response.json().catch(() => null)) as { order?: OrderRecord; message?: string } | null;
    if (!response.ok) {
      setMessage(data?.message ?? "Failed to update order");
      setLoading(false);
      return;
    }

    setMessage("Order updated successfully");
    setLoading(false);
  }

  return (
    <div className="space-y-4 rounded-[2rem] border border-white/10 bg-white/5 p-6">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">Status</label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">Internal notes</label>
        <textarea
          rows={5}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
        />
      </div>
      {message ? <p className="text-sm text-cyan-200">{message}</p> : null}
      <Button onClick={handleSave} disabled={loading}>
        {loading ? "Saving..." : "Save changes"}
      </Button>
    </div>
  );
}
