import type { PrintArea, ProductType } from "@fulfillment/types";

export const products: {
  id: ProductType;
  name: string;
  description: string;
  priceHint: string;
  features: string[];
  colors: string[];
}[] = [
  {
    id: "tshirt",
    name: "Custom T-Shirt",
    description:
      "The most flexible POD staple for brands, campaigns, and evergreen designs.",
    priceHint: "Best entry point for DTF and DTG optimization",
    features: ["Front / back / sleeve printing", "Fast US domestic shipping", "Cotton-friendly DTG option"],
    colors: ["#111827", "#ffffff", "#ef4444", "#0f766e"]
  },
  {
    id: "sweatshirt",
    name: "Custom Sweatshirt",
    description:
      "Warm, premium-feel apparel for higher perceived value and stronger margins.",
    priceHint: "Ideal for colder states and gift-oriented campaigns",
    features: ["High-coverage DTF graphics", "Brand-ready seasonal item", "Soft fleece interior"],
    colors: ["#111827", "#d6d3d1", "#1d4ed8", "#92400e"]
  },
  {
    id: "hoodie",
    name: "Custom Hoodie",
    description:
      "High-ticket POD product for premium offers, community merch, and winter launches.",
    priceHint: "Great for bundles and premium branded collections",
    features: ["Large print zones", "Comfort-first fit", "Strong AOV potential"],
    colors: ["#0f172a", "#fafaf9", "#7c3aed", "#065f46"]
  }
];

export const printAreas: { id: PrintArea; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "leftSleeve", label: "Left Sleeve" },
  { id: "rightSleeve", label: "Right Sleeve" }
];

export const templates = [
  {
    id: "bold-brand",
    name: "Bold Brand Drop",
    headline: "TEXAS QUALITY",
    accent: "Built for fast US fulfillment"
  },
  {
    id: "minimal-logo",
    name: "Minimal Logo Lockup",
    headline: "YOUR BRAND",
    accent: "Small chest print • clean premium look"
  },
  {
    id: "streetwear-back",
    name: "Streetwear Back Print",
    headline: "LIMITED RELEASE",
    accent: "Oversized back graphic with sleeve tag"
  }
];
