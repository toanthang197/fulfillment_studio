import { OrderTrackerForm } from "@/components/public/order-tracker-form";
import { resolveDesignPreviewDataUrl } from "@/lib/design-preview";
import { customerStatusMeta, customerStatusOrder } from "@/lib/order-status";
import { getDesign } from "@/lib/server/designs";
import { findTrackableOrder } from "@/lib/server/orders";

export default async function TrackOrderPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const orderNumber = typeof params.orderNumber === "string" ? params.orderNumber : "";
  const email = typeof params.email === "string" ? params.email : "";
  const order = orderNumber && email ? await findTrackableOrder(orderNumber, email) : null;
  const design = order?.designId ? await getDesign(order.designId) : null;
  const designPreviewUrl = design ? resolveDesignPreviewDataUrl(design) : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <div className="space-y-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Track order</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white">Let customers check their order status anytime.</h1>
        <p className="max-w-2xl text-lg leading-8 text-slate-300">
          Enter the order number and the email used at checkout to see the current production status and order details.
        </p>
      </div>

      <div className="mt-10">
        <OrderTrackerForm initialOrderNumber={orderNumber} initialEmail={email} />
      </div>

      {order ? (
        <div className="mt-10 grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-8 rounded-[2rem] border border-white/10 bg-white/5 p-8">
            <div className="grid gap-4 md:grid-cols-3">
              <InfoCard label="Order number" value={order.orderNumber} />
              <InfoCard label="Product" value={order.product} />
              <InfoCard label="Quantity" value={String(order.quantity)} />
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">Current status</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">{customerStatusMeta[order.status].label}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">{customerStatusMeta[order.status].description}</p>
            </div>

            <div className="space-y-4">
              {order.status === "cancelled" ? (
                <div className="flex gap-4 rounded-[1.5rem] border border-rose-400/20 bg-rose-400/10 p-5">
                  <div className="mt-1 h-3 w-3 rounded-full bg-rose-300" />
                  <div>
                    <p className="font-semibold text-white">{customerStatusMeta.cancelled.label}</p>
                    <p className="mt-1 text-sm leading-7 text-rose-100">{customerStatusMeta.cancelled.description}</p>
                  </div>
                </div>
              ) : (
                customerStatusOrder.map((status) => {
                  const isActive = customerStatusOrder.indexOf(status) <= customerStatusOrder.indexOf(order.status);
                  return (
                    <div key={status} className="flex gap-4 rounded-[1.5rem] border border-white/10 bg-slate-950/30 p-5">
                      <div className={`mt-1 h-3 w-3 rounded-full ${isActive ? "bg-cyan-300" : "bg-slate-600"}`} />
                      <div>
                        <p className={`font-semibold ${isActive ? "text-white" : "text-slate-500"}`}>{customerStatusMeta[status].label}</p>
                        <p className={`mt-1 text-sm leading-7 ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                          {customerStatusMeta[status].description}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-8">
            <h2 className="text-2xl font-semibold text-white">Order details</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard label="Customer" value={order.customerName} />
              <InfoCard label="Email" value={order.email} />
              <InfoCard label="Shirt color" value={order.shirtColor} />
              <InfoCard label="Print area" value={order.printArea} />
              <InfoCard label="Size mix" value={order.sizeMix || "—"} />
              <InfoCard label="Requested deadline" value={order.requestedDeadline || "—"} />
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Notes</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{order.notes || "No notes submitted."}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Design preview</p>
              {designPreviewUrl ? (
                <img src={designPreviewUrl} alt="Design preview" className="mt-4 w-full rounded-2xl border border-white/10 bg-white object-contain" />
              ) : (
                <p className="mt-3 text-sm text-slate-400">A saved preview is not available for this order yet.</p>
              )}
            </div>
          </section>
        </div>
      ) : orderNumber || email ? (
        <div className="mt-10 rounded-[2rem] border border-rose-400/20 bg-rose-400/10 p-6 text-sm leading-7 text-rose-100">
          We couldn’t find a matching order for that order number and email combination.
        </div>
      ) : null}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 break-words text-base font-semibold text-white">{value}</p>
    </div>
  );
}
