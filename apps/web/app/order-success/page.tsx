import Link from "next/link";
import { customerStatusMeta } from "@/lib/order-status";
import { findTrackableOrder } from "@/lib/server/orders";

export default async function OrderSuccessPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const orderNumber = typeof params.orderNumber === "string" ? params.orderNumber : "";
  const email = typeof params.email === "string" ? params.email : "";
  const order = orderNumber && email ? await findTrackableOrder(orderNumber, email) : null;
  const statusMeta = order ? customerStatusMeta[order.status] : null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-24 lg:px-8">
      <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-400/10 p-8 shadow-glow">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">Order submitted</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">Your order request has been received.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-200">
          Keep your order number safe. You can use it together with your email to track progress anytime.
        </p>

        {order ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <InfoCard label="Order number" value={order.orderNumber} />
            <InfoCard label="Email" value={order.email} />
            <InfoCard label="Current status" value={statusMeta?.label ?? order.status} />
          </div>
        ) : null}

        {statusMeta ? (
          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5 text-sm leading-7 text-slate-200">
            <p className="font-semibold text-white">{statusMeta.label}</p>
            <p className="mt-2">{statusMeta.description}</p>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href={order ? `/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}` : "/track-order"}
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
          >
            Track this order
          </Link>
          <Link
            href="/designer"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          >
            Create another design
          </Link>
        </div>
      </div>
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
