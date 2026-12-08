# Shop: monorepo with microservices and micro frontends

A small e-commerce app: **Home, Catalogue, Product detail, Cart, Checkout** (plus an order confirmation page).

- **Backend:** Node.js + TypeScript + Fastify, two services
- **Frontend:** React + TypeScript + Vite, two micro frontends loaded by a shell with Module Federation
- **Data:** your own `catalog.json`, built from the commercetools Sunrise sample data
- **Hosting:** not covered yet (see "Later: GCP")

## Architecture

```
Browser  ->  shell :5000  (header, routing, loads remotes at runtime)
               |-- mfe-catalog  :5001   Home, Catalogue, ProductDetail
               |-- mfe-checkout :5002   Cart, Checkout, OrderConfirmation
               |
               |-- /api/catalog/*  ->  catalog-service :4001  (products, categories)
               '-- /api/cart/*     ->  cart-service    :4002  (carts, checkout, orders)
                                          '-- calls catalog-service for product + price
```

| Folder | What it is |
| --- | --- |
| `packages/contracts` | TypeScript types shared by services and frontends (types only) |
| `packages/web-kit` | Browser helpers: API client, cart session, events, `useAsync`, `formatMoney` |
| `services/catalog-service` | Fastify. Reads `data/catalog.json` |
| `services/cart-service` | Fastify. In-memory carts and orders |
| `apps/mfe-catalog` | Micro frontend: Home, Catalogue, Product detail |
| `apps/mfe-checkout` | Micro frontend: Cart, Checkout, Order confirmation |
| `apps/shell` | Host app: header, routes, proxy to services |
| `scripts/import-sunrise.ts` | Converts Sunrise data into `catalog.json` |

## Run it

Requires Node 20+.

```bash
npm install
npm run dev          # starts all 5 processes
```

Open http://localhost:5000. It ships with 8 sample products so it works immediately.

## Use the Sunrise sample data

The Sunrise repo is mainly an importer for a commercetools project. This repo does not need a commercetools account: it reads the repo's JSON files directly.

```bash
git clone https://github.com/commercetools/commercetools-sunrise-data ../commercetools-sunrise-data
npm run seed:sunrise -- --src ../commercetools-sunrise-data/data --limit 12
```

Then restart `npm run dev` (the catalog service reads the file at startup).

- `--limit` keeps the catalogue small (default 12).
- The script finds products and categories by their JSON shape, not by file name. If it reports "No usable products", re-run with `--debug` and check `--src`.
- Products without a price are skipped. Products without an image show a placeholder.

## Step-by-step: how it is built

1. **Monorepo.** npm workspaces (`packages/*`, `services/*`, `apps/*`) in the root `package.json`. One `npm install`, one `npm run dev`. `tsconfig.base.json` holds shared compiler settings.
2. **Contracts.** `packages/contracts` defines `Product`, `Cart`, `Order` and so on. Both sides import these types, so an API change breaks the build instead of production.
3. **Catalog service.** Layers follow the Express boilerplate: `config` (convict) -> `repositories` (DAO) -> `services` -> `controllers` -> `routes`, wired by hand in `server.ts`. Endpoints: `GET /api/v1/categories`, `GET /api/v1/products?category=&q=&limit=&offset=`, `GET /api/v1/products/:idOrSlug`, `GET /api/v1/health-check`.
4. **Cart service.** Same layers. Adds `CatalogClient`, an HTTP call to the catalog service, so prices come from the server and not from the browser. Endpoints: `POST /carts`, `GET /carts/:id`, `POST /carts/:id/items`, `PATCH|DELETE /carts/:id/items/:productId`, `POST /carts/:id/checkout`, `GET /orders/:id`.
5. **web-kit.** One place for `fetch` calls and cart-id storage (`localStorage`), so both micro frontends behave the same.
6. **Micro frontends.** Each `vite.config.ts` uses `@module-federation/vite` and `exposes` page components. React, React DOM and React Router are `singleton` shared modules, so there is one copy at runtime.
7. **Shell.** `apps/shell` lists the `remotes`, owns the URL routes and lazy-loads each page: `lazy(() => import('catalog/Home'))`. A `RemoteBoundary` keeps the shell alive if a remote is down. Its dev proxy maps `/api/catalog/*` and `/api/cart/*` to the services.
8. **Cross-MFE communication.** MFEs never import each other. Adding to the cart fires a browser event (`shop:cart-changed`); the shell header listens and updates the count.

## Conventions kept from the Express boilerplate

| Boilerplate (Express) | Here (Fastify) |
| --- | --- |
| `convict` config, same env var names | Same (`API_PORT`, `LOG_LEVEL`, ...), with defaults so no `.env` is needed |
| `ExampleDao/Service/Controller/Router` classes with config-object DI | Same pattern |
| `middlewares/correlation-id` | `plugins/correlation-id` + Fastify `requestIdHeader` |
| `middlewares/error-handler`, `AppError`, `NotFoundError` | `plugins/error-handler`, same error classes |
| `GET /api/v1/health-check` | Same |
| pino logger + pino-pretty | Fastify's built-in pino + pino-pretty in development |
| Prettier config | Copied as-is |

## Good to know

- Carts and orders are **in memory**. Restarting `cart-service` clears them; the UI handles this by starting a fresh cart.
- Checkout is a demo: no payment, no stock handling.
- Run one piece alone: `npm run dev -w @shop/catalog-service`, or open `http://localhost:5001` for a micro frontend on its own.

## Troubleshooting

- **Blank page or "section could not be loaded":** a remote is not running. Check that ports 5001 and 5002 are up.
- **Port already in use:** ports are fixed (`strictPort`). Stop the other process.
- **npm peer dependency errors:** bump the Fastify plugins (`@fastify/cors`, `@fastify/helmet`) to their latest versions.
- **Federation errors after upgrading `@module-federation/vite`:** check its README for config changes.

## Later: GCP (not done yet)

- Services: add a Dockerfile per service (the boilerplate's multi-stage one works), deploy to Cloud Run.
- Frontends: `npm run build -w @shop/shell` etc., serve the static output from Cloud Storage or Cloud Run.
- One HTTPS load balancer with path rules `/api/catalog/*`, `/api/cart/*` (rewrite to `/api/v1/*`) and `/` -> shell. Set `CATALOG_MFE_URL` and `CHECKOUT_MFE_URL` for the shell build.
- Replace the in-memory cart and order stores with Firestore or Cloud SQL.
