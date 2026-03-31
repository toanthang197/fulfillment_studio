import Link from "next/link";
import { products } from "@/lib/data/catalog";
import { SectionHeading } from "@fulfillment/ui";

export function ProductsHighlight() {
  return (
    <section className="border-y border-white/10 bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <SectionHeading eyebrow="Main products" title="Start with the core apparel categories that sell best in the US market.">
          Focus the first release on T-shirts, sweatshirts, and hoodies, then expand into more garment types once order flow and mockup assets are stable.
        </SectionHeading>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">{product.id}</p>
                  <h3 className="mt-3 text-2xl font-semibold text-white">{product.name}</h3>
                </div>
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                  {product.priceHint}
                </span>
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-300">{product.description}</p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-cyan-300" />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition duration-200 hover:bg-white/10"
          >
            See all product details
          </Link>
        </div>
      </div>
    </section>
  );
}
