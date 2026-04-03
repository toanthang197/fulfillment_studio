import type { OrderStatus } from "@fulfillment/types";

export const customerStatusMeta: Record<OrderStatus, { label: string; description: string }> = {
  new: {
    label: "Order received",
    description: "Your order has been submitted successfully and is waiting for review."
  },
  in_review: {
    label: "Reviewing artwork",
    description: "We are checking the design, product details, and print setup before production."
  },
  approved: {
    label: "Approved for production",
    description: "Your order is approved and queued for printing."
  },
  in_production: {
    label: "In production",
    description: "The order is being printed and prepared for fulfillment."
  },
  shipped: {
    label: "Shipped",
    description: "Your order has left the facility and is on the way."
  },
  completed: {
    label: "Completed",
    description: "The order has been fulfilled successfully."
  },
  cancelled: {
    label: "Cancelled",
    description: "This order has been cancelled."
  }
};

export const customerStatusOrder: OrderStatus[] = [
  "new",
  "in_review",
  "approved",
  "in_production",
  "shipped",
  "completed"
];
