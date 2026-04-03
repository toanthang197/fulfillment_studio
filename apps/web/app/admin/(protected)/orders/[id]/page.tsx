import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDetailClient } from "@/components/admin/order-detail-client";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { resolveDesignPreviewDataUrl } from "@/lib/design-preview";
import { getDesign } from "@/lib/server/designs";
import { getOrder } from "@/lib/server/orders";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const design = order.designId ? await getDesign(order.designId) : null;
  const designPreviewUrl = design ? resolveDesignPreviewDataUrl(design) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/orders" className="text-sm text-cyan-300 transition hover:text-cyan-200">
            ← Back to orders
          </Link>
          <h2 className="mt-3 text-3xl font-semibold text-white">{order.orderNumber}</h2>
          <p className="mt-2 text-slate-400">Created {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-8">
          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold text-white">Customer details</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Info label="Customer name" value={order.customerName} />
              <Info label="Company" value={order.company || "—"} />
              <Info label="Email" value={order.email} />
              <Info label="Phone" value={order.phone || "—"} />
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-xl font-semibold text-white">Order details</h3>
              <Link
                href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Open customer tracking view
              </Link>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Info label="Product" value={order.product} />
              <Info label="Quantity" value={String(order.quantity)} />
              <Info label="Shirt color" value={order.shirtColor} />
              <Info label="Print area" value={order.printArea} />
              <Info label="Size mix" value={order.sizeMix || "—"} />
              <Info label="Requested deadline" value={order.requestedDeadline || "—"} />
            </div>
            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-sm font-medium text-slate-300">Notes</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">{order.notes || "No notes supplied."}</p>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold text-white">Saved design</h3>
            {design ? (
              <div className="mt-5 grid gap-6 lg:grid-cols-[320px_1fr]">
                <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-4">
                  {designPreviewUrl ? (
                    <img src={designPreviewUrl} alt="Design preview" className="h-full w-full rounded-2xl object-contain bg-white" />
                  ) : (
                    <div className="flex h-full min-h-64 items-center justify-center rounded-2xl border border-dashed border-white/10 text-sm text-slate-500">
                      No preview image saved
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <Info label="Design name" value={design.name} />
                  <Info label="Design id" value={design.id} />
                  <Info label="Design product" value={design.product} />
                  <Info label="Design print area" value={design.area} />
                  <Info label="Layer count" value={String(design.elements.length)} />
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-400">No saved design linked to this order.</p>
            )}
          </section>
        </div>

        <div>
          <OrderDetailClient orderId={order.id} initialStatus={order.status} initialNotes={order.notes} />
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-medium text-white break-words">{value}</p>
    </div>
  );
}
