import type { OrderListFilters } from "@fulfillment/types";
import { NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/server/admin-auth";
import { createOrder, listOrders } from "@/lib/server/orders";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters: OrderListFilters = {
    search: searchParams.get("search") ?? undefined,
    status: (searchParams.get("status") as OrderListFilters["status"]) ?? undefined,
    product: (searchParams.get("product") as OrderListFilters["product"]) ?? undefined
  };

  const orders = await listOrders(filters);
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const payload = await request.json();
  const result = await createOrder(payload);
  return NextResponse.json({ id: result.id, file: result.file, order: result.record });
}
