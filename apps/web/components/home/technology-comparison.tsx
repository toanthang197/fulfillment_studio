import { SectionHeading } from "@fulfillment/ui";

const rows = [
  ["Fabric compatibility", "Works across cotton, blends, canvas, and more", "Best on high-cotton garments"],
  ["Color impact", "Bold, vibrant results on dark garments", "Excellent fine detail and soft gradients"],
  ["Pre-treatment", "Not required", "Required for correct output"],
  ["Operating cost", "Lower and more scalable for POD", "Higher due to ink and prep process"],
  ["Best use case", "Flexible, cost-efficient everyday fulfillment", "Premium detail-focused artwork on suitable garments"]
];

export function TechnologyComparison() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="DTF vs DTG" title="Use the right print method for the artwork, not just the cheapest machine on hand.">
        The sales angle here is smart fulfillment: 70% DTF for flexibility and stronger cost control, 30% DTG for artwork that genuinely benefits from smoother detail and cotton-first output.
      </SectionHeading>
      <div className="mt-14 overflow-hidden rounded-[2rem] border border-white/10 bg-white/5">
        <div className="grid grid-cols-[1.25fr_1fr_1fr] border-b border-white/10 bg-slate-900/70 px-6 py-5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
          <span>Criteria</span>
          <span>DTF</span>
          <span>DTG</span>
        </div>
        {rows.map((row) => (
          <div key={row[0]} className="grid grid-cols-[1.25fr_1fr_1fr] gap-6 border-b border-white/10 px-6 py-5 text-sm leading-7 text-slate-300 last:border-none">
            <span className="font-semibold text-white">{row[0]}</span>
            <span>{row[1]}</span>
            <span>{row[2]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
