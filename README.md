# Fulfillment Studio

A monorepo starter for a POD / fulfillment brand website focused on US-based production with a hybrid designer experience.

## Included

- Marketing-first landing page
- SEO-ready Next.js app router setup
- Product catalog pages
- Service explainer pages for DTF / DTG / fulfillment
- Hybrid designer UI
  - 2D drag-and-drop editor powered by Konva
  - live mockup preview panel
  - front / back / sleeve print zones
- Save design API
- Submit order API
- Local JSON persistence for quick MVP testing

## Structure

```text
projects/fulfillment-studio
├── apps/web
├── packages/config
├── packages/types
└── packages/ui
```

## Quick start

```bash
cd projects/fulfillment-studio
npm install
npm run dev
```

Open <http://localhost:3000>

## Production notes

For a real deployment, the next upgrades should be:

1. Replace local JSON storage with PostgreSQL + object storage.
2. Replace mockup preview with licensed GLB apparel models.
3. Add auth for customer dashboards and order tracking.
4. Add payment, quoting, and admin workflows.
5. Add image optimization and CDN-backed uploads.

## Main edit points

- Brand copy and SEO config: `packages/config/src/site.ts`
- Homepage sections: `apps/web/components/home/*`
- Designer UI: `apps/web/components/designer/designer-shell.tsx`
- API endpoints: `apps/web/app/api/*`

## Output folders used at runtime

- `apps/web/data/designs`
- `apps/web/data/orders`

They are gitignored by default.
