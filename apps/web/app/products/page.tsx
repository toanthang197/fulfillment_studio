import { products } from "@/lib/data/catalog";
import { SectionHeading } from "@fulfillment/ui";

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="Products" title="Core garments for POD brands: T-shirts, sweatshirts, and hoodies.">
        This page is structured to help you swap placeholder copy, mockups, and specs with your real catalog later.
      </SectionHeading>
      <div className="mt-14 grid gap-8 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
            <div className="flex h-64 items-center justify-center bg-gradient-to-b from-slate-200 to-slate-300">
              <div className="relative h-44 w-36 rounded-b-[1.75rem] rounded-t-[2.75rem] shadow-2xl" style={{ backgroundColor: product.colors[0] }}>
                <div className="absolute left-[-2rem] top-7 h-20 w-12 rotate-[18deg] rounded-full" style={{ backgroundColor: product.colors[0] }} />
                <div className="absolute right-[-2rem] top-7 h-20 w-12 -rotate-[18deg] rounded-full" style={{ backgroundColor: product.colors[0] }} />
              </div>
            </div>
            <div className="p-7">
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">{product.id}</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">{product.name}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">{product.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-cyan-300" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
