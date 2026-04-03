import type { MetadataRoute } from "next";
import { siteConfig } from "@fulfillment/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/products", "/designer", "/track-order", "/order-success"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8
  }));
}
