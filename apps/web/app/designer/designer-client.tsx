"use client";

import { SectionHeading } from "@fulfillment/ui";
import { DesignerShell } from "@/components/designer/designer-shell";

export function DesignerClient() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-24 lg:px-8">
      <SectionHeading eyebrow="Designer" title="Hybrid product designer: drag-and-drop editing with live mockup preview.">
        This MVP focuses on the smooth part first: a browser-based 2D editor for text and uploads, paired with an apparel preview panel and order submission flow.
      </SectionHeading>
      <div className="mt-14">
        <DesignerShell />
      </div>
    </div>
  );
}
