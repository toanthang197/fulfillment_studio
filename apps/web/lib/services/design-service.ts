import type { DesignPayload } from "@fulfillment/types";

export async function saveDesign(payload: DesignPayload) {
  const response = await fetch("/api/designs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to save design");
  }

  return (await response.json()) as { id: string; file: string };
}
