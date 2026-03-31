import { SectionHeading } from "@fulfillment/ui";

const steps = [
  {
    title: "Customize online",
    body: "Upload artwork, add text, switch fonts, and preview front, back, or sleeve zones inside the browser."
  },
  {
    title: "Save design and submit",
    body: "Capture the design state, collect order details, and hand off a clean production-ready brief."
  },
  {
    title: "Print in Texas",
    body: "Match the garment and artwork to the right print method, then move it into production fast."
  },
  {
    title: "Ship within the US",
    body: "Fulfill domestically for faster delivery and a stronger buyer experience in the American market."
  }
];

export function Process() {
  return (
    <section className="border-y border-white/10 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <SectionHeading eyebrow="Workflow" title="A clean path from design to print to US delivery.">
          This section is built to reassure buyers that the process is simple, fast, and handled by a real production team rather than a vague middleman.
        </SectionHeading>
        <div className="mt-14 grid gap-6 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.title} className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cyan-400/15 text-sm font-semibold text-cyan-300">
                0{index + 1}
              </span>
              <h3 className="mt-5 text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
