import { siteConfig } from "@fulfillment/config";
import { SectionHeading } from "@fulfillment/ui";

export function FAQ() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="FAQ" title="The trust-building questions buyers always ask before they submit an order.">
        Tight answers here help reduce friction, answer SEO intent, and give the website more conversion depth.
      </SectionHeading>
      <div className="mt-14 space-y-5">
        {siteConfig.faqs.map((faq) => (
          <details key={faq.question} className="group rounded-[1.5rem] border border-white/10 bg-white/5 p-6" open>
            <summary className="cursor-pointer list-none text-lg font-semibold text-white">{faq.question}</summary>
            <p className="mt-3 text-sm leading-7 text-slate-300">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
