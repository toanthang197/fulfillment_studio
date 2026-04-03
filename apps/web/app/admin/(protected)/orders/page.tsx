import Link from "next/link";
import type { OrderListFilters } from "@fulfillment/types";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { products } from "@/lib/data/catalog";
import { listOrders, orderStatuses } from "@/lib/server/orders";

export default async function AdminOrdersPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters: OrderListFilters = {
    search: typeof params.search === "string" ? params.search : undefined,
    status: typeof params.status === "string" ? (params.status as OrderListFilters["status"]) : undefined,
    product: typeof params.product === "string" ? (params.product as OrderListFilters["product"]) : undefined
  };

  const orders = await listOrders(filters);
  const query = new URLSearchParams();
  if (filters.search) query.set("search", filters.search);
  if (filters.status) query.set("status", filters.status);
  if (filters.product) query.set("product", filters.product);
  const exportHref = `/api/admin/orders/export${query.toString() ? `?${query.toString()}` : ""}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Orders</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Incoming website orders</h2>
        </div>
        <a
          href={exportHref}
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
        >
          Export to Excel
        </a>
      </div>

      <form className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-6 md:grid-cols-[1.4fr_1fr_1fr_auto]">
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Search by order number, customer, email, company..."
          className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
        />
        <select name="status" defaultValue={filters.status ?? "all"} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
          <option value="all">All statuses</option>
          {orderStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <select name="product" defaultValue={filters.product ?? "all"} className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none">
          <option value="all">All products</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500">
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/60 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.length ? (
                orders.map((order) => (
                  <tr key={order.id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="px-6 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-white transition hover:text-cyan-300">
                        {order.orderNumber}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">{order.id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">{order.customerName}</p>
                      <p className="mt-1 text-xs text-slate-500">{order.email}</p>
                    </td>
                    <td className="px-6 py-4 capitalize">{order.product}</td>
                    <td className="px-6 py-4">{order.quantity}</td>
                    <td className="px-6 py-4"><OrderStatusBadge status={order.status} /></td>
                    <td className="px-6 py-4">{new Date(order.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                    No orders found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
