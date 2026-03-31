import Link from "next/link";
import { ArrowRight, Shirt, Sparkles, Truck } from "lucide-react";
import { siteConfig } from "@fulfillment/config";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-hero">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-28">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
            Texas-based printing + US fulfillment for Vietnamese sellers
          </div>

          <div className="space-y-6">
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white md:text-7xl">
              Launch US-ready apparel faster with a premium Texas fulfillment partner.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">
              High-quality DTF-first printing, selective DTG for detail-heavy artwork, fast domestic shipping, and a conversion-focused custom designer built for POD brands.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/designer"
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-500"
            >
              Start designing <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition duration-200 hover:bg-white/10"
            >
              Explore services
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {siteConfig.stats.map((stat) => (
              <div key={stat.label} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="text-2xl font-semibold text-white">{stat.value}</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 rounded-[2rem] bg-cyan-400/15 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-glow backdrop-blur">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
                <Truck className="h-6 w-6 text-cyan-300" />
                <p className="mt-4 text-lg font-semibold text-white">Ship fast across the US</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Texas location helps reduce delivery time for US customers and improves post-purchase satisfaction.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
                <Sparkles className="h-6 w-6 text-cyan-300" />
                <p className="mt-4 text-lg font-semibold text-white">DTF-first for stronger margins</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Lower operating cost, strong wash durability, and broad fabric compatibility for scalable POD fulfillment.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-slate-900 to-slate-800 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Live customization</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Canva-style design flow</h2>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <Shirt className="h-8 w-8 text-white" />
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {["Upload graphics", "Edit typography", "Preview print zones"].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-[1.5rem] border border-dashed border-cyan-400/25 bg-slate-950/70 p-6">
                <div className="mx-auto flex h-72 max-w-sm items-center justify-center rounded-[2rem] bg-gradient-to-b from-slate-100 to-slate-300">
                  <div className="relative h-52 w-40 rounded-b-[1.75rem] rounded-t-[3rem] bg-slate-900 shadow-2xl">
                    <div className="absolute left-[-2.5rem] top-8 h-24 w-14 rotate-[18deg] rounded-full bg-slate-900" />
                    <div className="absolute right-[-2.5rem] top-8 h-24 w-14 -rotate-[18deg] rounded-full bg-slate-900" />
                    <div className="absolute left-1/2 top-16 h-24 w-24 -translate-x-1/2 rounded-2xl border border-cyan-400/40 bg-cyan-400/10 p-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                      POD Fast Lane
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
