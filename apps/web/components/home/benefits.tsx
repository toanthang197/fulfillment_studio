import { Clock3, Palette, ShieldCheck, Wallet } from "lucide-react";
import { SectionHeading } from "@fulfillment/ui";

const benefits = [
  {
    icon: Wallet,
    title: "Better unit economics",
    body: "DTF handles the majority of jobs at lower cost, helping you protect margin without sacrificing print durability."
  },
  {
    icon: Clock3,
    title: "US-based speed",
    body: "Print and fulfill from Texas to reduce transit time and improve delivery experience for American buyers."
  },
  {
    icon: Palette,
    title: "Design flexibility",
    body: "Handle dark garments, mixed fabrics, bold art, and text-heavy layouts through a hybrid DTF + DTG workflow."
  },
  {
    icon: ShieldCheck,
    title: "Trustworthy quality control",
    body: "Artwork is matched to the right print method rather than forcing one method onto every order."
  }
];

export function Benefits() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="Why sellers choose this model" title="Built for Vietnam-based sellers who need a real US production edge.">
        Your website should not just look good. It should explain why your fulfillment model improves margin, quality, and shipping speed compared to outsourcing blindly.
      </SectionHeading>
      <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {benefits.map((item) => (
          <div key={item.title} className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
            <item.icon className="h-6 w-6 text-cyan-300" />
            <h3 className="mt-5 text-xl font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
