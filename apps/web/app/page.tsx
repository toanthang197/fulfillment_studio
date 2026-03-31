import { Benefits } from "@/components/home/benefits";
import { FAQ } from "@/components/home/faq";
import { FinalCTA } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { Process } from "@/components/home/process";
import { ProductsHighlight } from "@/components/home/products-highlight";
import { TechnologyComparison } from "@/components/home/technology-comparison";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Benefits />
      <ProductsHighlight />
      <TechnologyComparison />
      <Process />
      <FAQ />
      <FinalCTA />
    </>
  );
}
