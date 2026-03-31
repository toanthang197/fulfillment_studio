import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-8">
      <div className="rounded-[2rem] border border-cyan-400/20 bg-gradient-to-r from-cyan-500/15 via-slate-900 to-fuchsia-500/10 p-10 shadow-glow">
        <div className="max-w-3xl space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-cyan-300">Ready to launch</p>
          <h2 className="text-4xl font-semibold tracking-tight text-white">
            Give buyers a premium website experience before you ever touch paid traffic.
          </h2>
          <p className="text-lg leading-8 text-slate-300">
            Lead with speed, trust, and a design flow that feels modern. Then connect it to real production capacity in Texas.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/designer"
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-500"
            >
              Open designer
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition duration-200 hover:bg-white/10"
            >
              Browse products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
