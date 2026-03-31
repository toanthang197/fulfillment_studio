import { siteConfig } from "@fulfillment/config";
import { SectionHeading } from "@fulfillment/ui";

const cards = [
  {
    title: "US-based fulfillment",
    body: "Production and shipping are handled from Texas so customers in the US receive orders faster and with more predictable delivery windows."
  },
  {
    title: "DTF-first printing strategy",
    body: "Most orders default to DTF for cost control, durability, and fabric flexibility. That gives sellers better room to scale."
  },
  {
    title: "Selective DTG for detail",
    body: "When artwork benefits from smoother gradients or cotton-focused softness, DTG becomes the premium option."
  },
  {
    title: "Online customization workflow",
    body: "Customers can upload designs, edit text, switch fonts, preview print zones, save the result, and send an order request."
  }
];

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="Services" title="A focused service offer for apparel brands selling into the US market.">
        {siteConfig.description}
      </SectionHeading>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className="rounded-[2rem] border border-white/10 bg-white/5 p-8">
            <h2 className="text-2xl font-semibold text-white">{card.title}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">{card.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
