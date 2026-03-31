import Link from "next/link";
import { siteConfig } from "@fulfillment/config";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 text-sm text-slate-400 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <p className="text-lg font-semibold text-white">{siteConfig.name}</p>
          <p className="max-w-md leading-7">{siteConfig.description}</p>
        </div>
        <div>
          <p className="mb-4 font-semibold text-white">Navigation</p>
          <div className="space-y-3">
            {siteConfig.nav.map((item) => (
              <Link key={item.href} href={item.href} className="block transition hover:text-cyan-300">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 font-semibold text-white">Contact</p>
          <div className="space-y-3">
            <p>{siteConfig.contact.location}</p>
            <p>{siteConfig.contact.email}</p>
            <p>{siteConfig.contact.phone}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
