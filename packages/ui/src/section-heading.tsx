import type { PropsWithChildren } from "react";

export function SectionHeading({
  eyebrow,
  title,
  children
}: PropsWithChildren<{ eyebrow: string; title: string }>) {
  return (
    <div className="mx-auto max-w-3xl space-y-4 text-center">
      <span className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">{title}</h2>
      <p className="text-base leading-7 text-slate-300 md:text-lg">{children}</p>
    </div>
  );
}
