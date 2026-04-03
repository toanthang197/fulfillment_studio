import type { OrderStatus } from "@fulfillment/types";
import { cn } from "@/lib/utils";

const statusClasses: Record<OrderStatus, string> = {
  new: "bg-cyan-400/15 text-cyan-200 border-cyan-400/30",
  in_review: "bg-amber-400/15 text-amber-200 border-amber-400/30",
  approved: "bg-emerald-400/15 text-emerald-200 border-emerald-400/30",
  in_production: "bg-fuchsia-400/15 text-fuchsia-200 border-fuchsia-400/30",
  shipped: "bg-sky-400/15 text-sky-200 border-sky-400/30",
  completed: "bg-emerald-500/15 text-emerald-100 border-emerald-500/30",
  cancelled: "bg-rose-400/15 text-rose-200 border-rose-400/30"
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]", statusClasses[status])}>
      {status.replaceAll("_", " ")}
    </span>
  );
}
