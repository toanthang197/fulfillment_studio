import type { OrderPayload, OrderRecord } from "@fulfillment/types";

export async function submitOrder(payload: OrderPayload) {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to submit order");
  }

  return (await response.json()) as { id: string; file: string; order: OrderRecord };
}
