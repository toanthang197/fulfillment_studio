export const siteConfig = {
  name: "Texas Fulfillment Studio",
  description:
    "US-based fulfillment and on-demand apparel printing from Texas for Vietnamese sellers who want faster US shipping, better quality control, and healthier margins.",
  url: "https://example.com",
  ogImage: "/og-image.jpg",
  nav: [
    { label: "Services", href: "/services" },
    { label: "Products", href: "/products" },
    { label: "Designer", href: "/designer" },
    { label: "Track Order", href: "/track-order" }
  ],
  contact: {
    email: "hello@example.com",
    phone: "+1 (000) 000-0000",
    location: "Texas, USA"
  },
  stats: [
    { value: "24-48h", label: "average production turnaround" },
    { value: "US-based", label: "printing and fulfillment from Texas" },
    { value: "70 / 30", label: "DTF-first workflow with DTG when detail demands it" }
  ],
  faqs: [
    {
      question: "Do you support sellers based in Vietnam?",
      answer:
        "Yes. The positioning of this website is built for Vietnamese sellers who want US production, fulfillment, and faster domestic shipping for American buyers."
    },
    {
      question: "When do you choose DTF vs DTG?",
      answer:
        "DTF is the default for most designs because it is cost-efficient, durable, and flexible across fabrics. DTG is used for artwork that benefits from smoother gradients and premium cotton-focused output."
    },
    {
      question: "Can customers design directly on the website?",
      answer:
        "Yes. The included designer lets customers upload art, add text, select fonts, switch print zones, save designs, and submit an order request."
    },
    {
      question: "Is this ready for real production?",
      answer:
        "This source code is built as a polished MVP foundation. For live production, the next step is connecting database, storage, payments, and licensed 3D apparel assets."
    }
  ]
} as const;
