"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@fulfillment/ui";

export function OrderTrackerForm({
  initialOrderNumber = "",
  initialEmail = ""
}: {
  initialOrderNumber?: string;
  initialEmail?: string;
}) {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState(initialEmail);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("orderNumber", orderNumber);
    params.set("email", email);
    router.push(`/track-order?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 md:grid-cols-[1fr_1fr_auto]">
      <input
        value={orderNumber}
        onChange={(event) => setOrderNumber(event.target.value)}
        placeholder="Order number"
        className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
        required
      />
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email used for the order"
        className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
        required
      />
      <Button type="submit">Track order</Button>
    </form>
  );
}
