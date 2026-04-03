import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { OrderListFilters, OrderPayload, OrderRecord, OrderStatus } from "@fulfillment/types";
import { dataRoot, ensureDirectory, listJsonFiles, readJsonFile, writeJsonFile } from "./storage";

const ordersDirectory = join(dataRoot, "orders");

export const orderStatuses: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "in_review", label: "In review" },
  { value: "approved", label: "Approved" },
  { value: "in_production", label: "In production" },
  { value: "shipped", label: "Shipped" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" }
];

function createOrderNumber(date = new Date()) {
  const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FS-${datePart}-${randomPart}`;
}

export async function createOrder(payload: OrderPayload) {
  await ensureDirectory(ordersDirectory);

  const now = new Date().toISOString();
  const record: OrderRecord = {
    id: randomUUID(),
    orderNumber: createOrderNumber(),
    createdAt: now,
    updatedAt: now,
    status: "new",
    source: "website",
    ...payload
  };

  const filePath = join(ordersDirectory, `${record.id}.json`);
  await writeJsonFile(filePath, record);

  return { id: record.id, file: filePath, record };
}

export async function getOrder(id: string) {
  return readJsonFile<OrderRecord>(join(ordersDirectory, `${id}.json`));
}

export async function listOrders(filters: OrderListFilters = {}) {
  const files = await listJsonFiles(ordersDirectory);
  const items = (
    await Promise.all(files.map((file) => readJsonFile<OrderRecord>(file)))
  ).filter(Boolean) as OrderRecord[];

  const search = filters.search?.trim().toLowerCase();

  return items
    .filter((item) => {
      if (filters.status && filters.status !== "all" && item.status !== filters.status) {
        return false;
      }

      if (filters.product && filters.product !== "all" && item.product !== filters.product) {
        return false;
      }

      if (search) {
        const haystack = [
          item.orderNumber,
          item.customerName,
          item.company,
          item.email,
          item.phone,
          item.notes
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(search)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findTrackableOrder(orderNumber: string, email: string) {
  const orders = await listOrders();
  const normalizedOrderNumber = orderNumber.trim().toUpperCase();
  const normalizedEmail = email.trim().toLowerCase();

  return (
    orders.find(
      (order) =>
        order.orderNumber.trim().toUpperCase() === normalizedOrderNumber &&
        order.email.trim().toLowerCase() === normalizedEmail
    ) ?? null
  );
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<OrderRecord, "status" | "notes" | "requestedDeadline">>
) {
  const current = await getOrder(id);
  if (!current) return null;

  const next: OrderRecord = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  await writeJsonFile(join(ordersDirectory, `${id}.json`), next);
  return next;
}
