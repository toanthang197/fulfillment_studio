import type { OrderListFilters } from "@fulfillment/types";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { isAdminRequestAuthenticated } from "@/lib/server/admin-auth";
import { listOrders } from "@/lib/server/orders";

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
  const rows = orders.map((order) => ({
    "Order #": order.orderNumber,
    Status: order.status,
    Customer: order.customerName,
    Company: order.company ?? "",
    Email: order.email,
    Phone: order.phone ?? "",
    Product: order.product,
    Quantity: order.quantity,
    "Shirt Color": order.shirtColor,
    "Print Area": order.printArea,
    "Size Mix": order.sizeMix ?? "",
    Deadline: order.requestedDeadline ?? "",
    Notes: order.notes ?? "",
    "Created At": order.createdAt,
    "Updated At": order.updatedAt
  }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.xlsx"`
    }
  });
}
