<div align="center">

<img src="docs/assets/hero-banner.svg" alt="ShopPilot AI — a full-stack storefront with verifiable payments and fulfillment" width="100%" />

# ShopPilot AI

**Storefront, checkout, fulfillment, and admin — engineered to verify every step.**

ShopPilot AI is a full-stack e-commerce platform for a clothing store. It combines a Next.js 16 storefront with server-priced Stripe Checkout, email-verified authentication, least-privilege PostgreSQL, and a durable fulfillment pipeline that reconciles every payment against an immutable order snapshot.

[![Next.js](https://img.shields.io/badge/Next.js-16-0B0F1F?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-0B0F1F?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0B0F1F?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-0B0F1F?style=flat-square&logo=postgresql&logoColor=white)](https://supabase.com)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout-0B0F1F?style=flat-square&logo=stripe&logoColor=white)](https://stripe.com)
[![License](https://img.shields.io/badge/License-MIT-0B0F1F?style=flat-square)](LICENSE)

[Overview](#overview) · [Features](#features) · [Screenshots](#product-screenshots) · [Architecture](#architecture) · [Getting started](#getting-started) · [Roadmap](#roadmap)

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Product screenshots](#product-screenshots)
- [Architecture](#architecture)
  - [Request layers](#request-layers)
- [Tech stack](#tech-stack)
- [Engineering deep dive](#engineering-deep-dive)
  - [Database design](#database-design)
  - [Authentication and authorization](#authentication-and-authorization)
  - [Payment processing](#payment-processing)
  - [Orders, fulfillment, and catalog sync](#orders-fulfillment-and-catalog-sync)
  - [Security architecture](#security-architecture)
  - [Testing strategy](#testing-strategy)
  - [Error handling and reliability](#error-handling-and-reliability)
- [Getting started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Database setup](#database-setup)
  - [Run locally](#run-locally)
  - [Environment variable reference](#environment-variable-reference)
  - [Scripts](#scripts)
  - [Testing](#testing)
  - [Production build and deployment](#production-build-and-deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Documentation and links](#documentation-and-links)
- [License](#license)

## Overview

ShopPilot AI is the project name for this commerce platform. The current release implements the full shopping and operations flow: catalog browsing, search, cart, wishlist, checkout, order history, email-driven account recovery, and an admin catalog that stays consistent with Stripe. AI shopping features are on the [roadmap](#roadmap) and are **not yet implemented** in this repository.

The application is built around a small set of hard guarantees:

- **Server-priced checkout.** Stripe line items come from a server-created snapshot of the cart. The client never supplies a price.
- **Verifiable identity.** Authenticated operations resolve to a typed Principal. UI role checks are advisory; writes repeat the authoritative check.
- **Durable fulfillment.** A signed Stripe webhook records an immutable event receipt and a work row. Reconciliation, order creation, email delivery, and cart cleanup run as retryable, leased work.
- **Least-privilege data access.** One Drizzle schema (`app_private`) with separated runtime, migrator, and owner PostgreSQL roles.
- **No silent partial states.** Failed catalog changes and email effects stay `needs_attention` until an authorized operator replays them with an audit trail.

The storefront ships with a neutral brand wordmark (`Store`) and a responsive, accessible design system documented in [DESIGN.md](DESIGN.md).

## Features

<table>
<tr>
<td valign="top" width="50%">

**Storefront**

- Home showcase with rotating hero, category bands, and section rows
- Category listings, new arrivals, and search across the catalog
- Product pages with color variants, size picker, photo viewer, and related items
- Help pages with size chart
- Light and dark themes, reduced-motion support, and keyboard navigation
- Quick add from listing cards and a slide-in bag drawer

**Account**

- Email and password sign-up with required email verification
- Forgot password and reset; reset revokes all sessions
- Optional Google sign-in, off by default; server fails closed if flags differ
- Profile editing and account navigation
- Session-scoped wishlist and bag

</td>
<td valign="top" width="50%">

**Checkout and orders**

- Server-built cart snapshot, up to 100 lines, with EUR amount limits enforced
- Stripe Checkout with idempotent checkout intents
- Signed webhook receipt, durable fulfillment worker, and 5-minute cron sweep
- Order confirmation page that loads only a session the buyer owns
- Order history and order detail pages
- Customer confirmation and merchant notification email through Resend

**Admin and operations**

- Admin product create, edit, and archive with Stripe catalog sync
- Durable catalog-sync operations with retries and operator replay
- Fulfillment replay with a required reason and audit log
- Role-based access: `catalog:manage` for catalog routes, `fulfillment:manage` for replay
- Architecture, privilege, and release verification scripts

</td>
</tr>
</table>

## Product screenshots

No application screenshots are in this repository yet. Every card below shows a labeled placeholder, not a product screenshot. The generated system diagram is shown under [Architecture](#architecture). The admin UI in this revision has no dashboard route; it provides product create and edit pages only. The gallery uses the planned files in [`docs/assets/screenshots/`](docs/assets/screenshots/README.md).

<table>
<tr>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: home showcase" />
<sub><strong>Home showcase</strong> · <code>/</code> · desktop, light mode</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: search and discovery" />
<sub><strong>Search and discovery</strong> · <code>/search</code></sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: product detail page" />
<sub><strong>Product detail</strong> · <code>/[category]/[id]</code></sub>
</td>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: bag and cart" />
<sub><strong>Bag and cart</strong> · <code>/cart</code> or bag drawer</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: checkout hand-off and order confirmation" />
<sub><strong>Checkout and confirmation</strong> · <code>/result</code></sub>
</td>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: orders page" />
<sub><strong>Orders</strong> · <code>/orders</code></sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: admin product form" />
<sub><strong>Admin product form</strong> · <code>/admin/products/create</code></sub>
</td>
<td width="50%" valign="top" align="center">
<img src="docs/assets/screenshots/placeholder.svg" width="100%" alt="Screenshot pending: authentication and mobile navigation" />
<sub><strong>Authentication and mobile navigation</strong> · <code>/login</code></sub>
</td>
</tr>
</table>

To replace a placeholder, capture the real page from a local or staging database with synthetic data, save it under `docs/assets/screenshots/`, and follow the naming and capture rules in [docs/assets/screenshots/README.md](docs/assets/screenshots/README.md). Do not use stock images or mockups as product screenshots.

## Architecture

<img src="docs/assets/screenshots/architecture.svg" width="100%" alt="ShopPilot AI system architecture: browser and Vercel Cron call the Next.js App Router, which uses Better Auth, identity and data access, order fulfillment and catalog sync engines, Stripe, Resend, Supabase Storage, and Supabase PostgreSQL." />

The diagram shows the implemented request, identity, payment, fulfillment, and catalog flows. A text version of the same relationships is in the collapsed block below.

<details>
<summary>Text version of the architecture diagram</summary>

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    UI["Storefront · Bag · Checkout · Admin"]
  end

  subgraph App["Next.js 16 App Router"]
    Proxy["proxy.ts<br/>canonical origin, CSRF origin check, route guards"]
    Pages["Server Components<br/>and Server Actions"]
    API["Route Handlers<br/>auth, cart, wishlist, admin, Stripe, cron"]
    Identity["src/lib/identity<br/>Principal boundary"]
    Access["src/lib/data-access<br/>Principal-bound operations"]
    Fulfill["Order fulfillment engine"]
    Sync["Catalog sync engine"]
  end

  DB[("Supabase PostgreSQL<br/>app_private schema")]
  Stripe["Stripe Checkout<br/>and Webhooks"]
  Storage["Supabase Storage<br/>product-images"]
  Resend["Resend Email API"]
  Cron["Vercel Cron<br/>every 5 minutes"]

  UI --> Proxy
  Proxy --> Pages
  Proxy --> API
  Pages --> Identity
  API --> Identity
  Identity --> Access
  Access --> DB
  API --> Stripe
  Stripe -- "signed webhook" --> API
  API --> Fulfill
  Fulfill --> DB
  Fulfill --> Stripe
  Fulfill --> Resend
  API --> Sync
  Sync --> Stripe
  Sync --> Storage
  Sync --> DB
  Cron --> Fulfill
  Cron --> Sync
```

</details>

### Request layers

| Layer | Path | Responsibility |
| --- | --- | --- |
| Edge proxy | `src/proxy.ts` | Canonical-origin redirects, cross-origin write rejection, admin and order route guards, 404 rewriting for unknown catalog slugs |
| Identity | `src/lib/identity` | The only request-credential boundary; returns opaque user or purpose-limited system Principals |
| Data access | `src/lib/data-access` | Application interface to repositories; public catalog reads are separate from Principal-bound operations |
| Persistence | `src/lib/db/drizzle` | Drizzle schema, connection, and repositories; guarded by the architecture check |
| Fulfillment | `src/lib/order-fulfillment` | Webhook receipts, work leases, checkout reconciliation, and effects |
| Catalog sync | `src/lib/catalog-sync` | Durable Stripe and Storage coordination with a publication gate |
| UI | `src/components` | React 19 components with Tailwind, Radix UI, TanStack Query, and Motion |

`npm run verify:architecture` enforces the import boundaries. Repositories, Drizzle connections, raw tables, and transactions are not importable from UI code.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.4 (App Router, Cache Components), React 19, TypeScript 5.9 (strict) |
| Styling and UI | Tailwind CSS 3.4, Radix UI, Motion, Sonner, Geist and Archivo fonts |
| Client state | TanStack Query 5, typed fetch hooks and mutations |
| Authentication | Better Auth 1.7 with email/password, email verification, admin plugin, optional Google OAuth |
| Database | PostgreSQL via Supabase, Drizzle ORM 0.45, Drizzle Kit migrations |
| Storage | Supabase Storage, public `product-images` bucket (JPEG, PNG, WebP, 5 MiB limit) |
| Payments | Stripe Checkout and Stripe webhooks (SDK 22.5) |
| Email | Resend HTTP API with idempotency keys |
| Validation | Zod 4 and drizzle-zod |
| Testing | Node.js test runner, `e2e` browser suite with an AI agent, React Doctor |
| CI | GitHub Actions: tests, PostgreSQL 15 cutover rehearsal, typecheck, lint, architecture and release gates, build, audit |

## Engineering deep dive

The sections below cover the parts of the system that carry the most risk. Open each collapsed block for schema, control flow, and operational detail.

### Database design

All application objects live in the `app_private` schema. Authentication tables follow Better Auth's model: `user`, `session`, `account`, and `verification`.

<details>
<summary>Core tables, roles, and migration workflow</summary>

#### Core tables

| Table | Purpose |
| --- | --- |
| `products_items` | Durable product identity, price, category, media URL, archive timestamp |
| `products_variants` | Color variants with Stripe price id, size array, image array, archive timestamp |
| `cart_items` | Per-user cart lines keyed by variant and size; quantity must be positive |
| `wishlist` | Per-user saved products with a unique user and product constraint |
| `checkout_intents` | Durable server-created checkout snapshot, optional bound Stripe session, expiry |
| `order_items` | Order header: owner, order number, status, delivery date |
| `customer_info` | Buyer contact, address JSON, Stripe order id, total, currency |
| `order_products` | Immutable purchased lines with product, color, image, unit amount, and quantity |
| `historical_order_price_evidence` | Stripe line item evidence for historical prices |
| `stripe_event_receipts` | Immutable record of every received Stripe event |
| `fulfillment_work` | One durable fulfillment obligation per Checkout Session |
| `fulfillment_effects` | Durable outbound effects: order email and cart cleanup |
| `fulfillment_replay_audit` | Operator replay reasons and prior state |
| `catalog_sync_operations` | Durable catalog mutation with target, Stripe result, lease, and state |
| `catalog_sync_replay_audit` | Operator replay reasons for catalog sync |

The schema includes unique constraints, foreign keys with deliberate `restrict` or `cascade` behavior, check constraints for positive quantities and amounts, and indexes for claim queries and ownership lookups. It is defined in `src/lib/db/drizzle/schema/` and applied through 20 migrations in `drizzle/migrations/`.

#### Database interaction flow

```mermaid
flowchart TD
  A["Payment confirmed event received"] --> B["Store immutable Stripe event receipt"]
  B --> C["Create or find fulfillment work row"]
  C --> D["Worker claims work with lease"]
  D --> E{"Reconcile Stripe session<br/>with checkout snapshot"}
  E -- "Permanent mismatch" --> F["needs_attention"]
  E -- "Transient failure" --> G["Back off and retry"]
  E -- "Matches" --> H["One transaction: find or create order,<br/>mark work succeeded, enqueue effects"]
  H --> I["Effect: send customer and owner email"]
  H --> J["Effect: clean purchased cart lines"]
  I --> K{"Delivered or<br/>retryable failure?"}
  K -- "Retryable" --> L["Retry with independent lease"]
  K -- "Permanent refusal" --> F
  J --> M["Idempotent cleanup complete"]
```

#### PostgreSQL roles

| Role | Used by | Capability |
| --- | --- | --- |
| `app_owner` | No login | Owns every application table, sequence, enum, and schema |
| `app_migrator` | `MIGRATION_DATABASE_URL` | `NOINHERIT`; the only login that may `SET ROLE app_owner` after proving direct private DDL is denied |
| `app_runtime` | `DATABASE_URL`, `VERIFY_DATABASE_URL` | Schema usage and required DML only; cannot create or own objects |
| Bootstrap actor | One-time setup | Creates roles using `scripts/database/bootstrap-roles.sql` |

`npm run db:push` is intentionally disabled and exits with an error. Generate a reviewed migration with `npm run db:generate`, then apply it with `npm run db:migrate`.

</details>

### Authentication and authorization

Authentication is handled by Better Auth in `src/utils/auth.ts` with email/password enabled and email verification required before sign-in. Authorization maps Better Auth roles to typed capabilities.

<details>
<summary>Verification, reset, admin promotion, and capability checks</summary>

- **Sign-up privacy.** Sign-up returns the same "check your email" response for new and existing addresses. The response does not reveal whether an account exists. Auth mail is sent after the response, so timing does not leak account existence either.
- **Verification links.** Links last one hour. Opening a link verifies the address but does not sign the browser in, which prevents a link opened in another browser from taking over the session. Verification links use `/email-verification` as their callback.
- **Password reset.** Requests answer the same for any address. A reset signs the account out everywhere and marks the email verified.
- **No standalone resend.** `/api/auth/send-verification-email` returns 404. Signing in again or resetting the password sends a new link.
- **Google OAuth.** Disabled by default. Enable only when both server and public flags are `true` and credentials are set; the server fails closed on mismatched flags. Provider linking requires an already verified local email.
- **Administrators.** The first admin is promoted by Better Auth user id, not email, with `ADMIN_USER_ID=<id> npm run auth:bootstrap-admin`. The script grants `admin` and marks the email verified.
- **Authorization model.** Better Auth's `admin` role maps to the `catalog:manage` capability. Fulfillment replay requires `fulfillment:manage`. `src/lib/identity` returns typed Principals and rejects mismatched system purposes. API writes repeat capability checks even when UI hides controls.
- **Rate limiting and origin.** Forms without JavaScript call Better Auth through `auth.handler`, keeping its origin checks and, in production, its rate limiter. `src/proxy.ts` rejects cross-origin cookie writes to application APIs. In production, Better Auth rate-limits by client IP from `X-Forwarded-For`; on Vercel that header is overwritten with the caller's address.

</details>

### Payment processing

`POST /api/stripe/payment` accepts a JSON body with a list of cart item ids. The server loads the items with the user Principal, builds a snapshot of at most 100 lines, checks the EUR amount bounds, and persists a durable checkout intent before creating the Stripe session.

<details>
<summary>Checkout sequence, server pricing, and reconciliation rules</summary>

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant A as Next.js App
  participant DB as PostgreSQL
  participant S as Stripe
  participant W as Fulfillment sweep
  participant R as Resend

  B->>A: POST /api/stripe/payment with cart item ids
  A->>A: Require authenticated user Principal
  A->>DB: Read owned cart items and catalog prices
  A->>DB: Claim durable checkout intent with snapshot
  A->>S: Create Checkout Session with idempotency key
  S-->>A: Session id and hosted URL
  A->>DB: Bind session id to intent
  A-->>B: Checkout URL
  B->>S: Pay on Stripe Checkout
  S-->>B: Redirect to /result?session_id=...
  S->>A: POST /api/stripe/webhooks with signed event
  A->>DB: Store event receipt and fulfillment work
  A-->>S: Confirm receipt, then schedule sweep after response
  A->>W: Run sweep with after()
  W->>S: Retrieve session and line items
  W->>DB: Reconcile, create order, mark work succeeded, enqueue effects
  W->>R: Send customer and owner emails with idempotency keys
  W->>DB: Clean purchased cart lines
  B->>A: Load /result for owned session only
```

The snapshot holds variant, size, quantity, Stripe price id, unit amount, currency `eur`, and display fields. Fulfillment re-fetches the session, reconciles charged quantities, unit amounts, and currency against that snapshot, and never uses the live cart as input.

- Stripe Checkout Session metadata carries only the opaque `checkoutIntentId`; line items and prices are server-side.
- Existing open or completed sessions are reused instead of creating duplicates, and superseded sessions are expired.
- The result page and `GET /api/stripe/checkout_sessions` check session ownership. The `checkout_sessions` API response sets `Cache-Control: private, no-store`.
- Local development can use the `emulate` Stripe emulator through `STRIPE_EMULATOR_URL`; the variable is rejected in production.

</details>

### Orders, fulfillment, and catalog sync

Order and catalog writes use durable state machines. Work is persisted, claimed with leases, retried on transient failures, and held for operator replay when a failure is permanent.

<details>
<summary>Order states, background execution, replay, and catalog publication gate</summary>

**Order status** values are `confirmed`, `processing`, `shipped`, `delivered`, and `cancelled`, constrained in both Zod and PostgreSQL.

**Fulfillment states** for work and effects are `pending`, `processing`, `succeeded`, and `needs_attention`. Workers claim rows with leases and `next_attempt_at`. Transient failures retry with backoff, up to 8 attempts. Deterministic failures, such as a charged total mismatch, a missing variant, an invalid Resend key, or an unverified domain, go directly to `needs_attention`.

**Background execution** has three entry points:

1. The Stripe webhook registers the event receipt and schedules a background sweep with `after()`.
2. The result page can request the same work row after verifying session ownership.
3. Vercel Cron calls `GET /api/cron/fulfillment` every five minutes to recover missed work and expired leases.

Both cron routes accept only `Authorization: Bearer <CRON_SECRET>`. They return 401 for any other credential, including a client-supplied `x-vercel-cron` header, and 503 when `CRON_SECRET` is missing.

**Operator replay** is exposed at `POST /api/admin/fulfillment/replay` for work and effects in a terminal state. Each replay captures the operator id and reason in `fulfillment_replay_audit`.

**Catalog sync** uses the same durable pattern for admin product changes. A mutation creates an active `catalog_sync_operations` row and keeps new or changed products hidden behind an archive publication gate while it coordinates local data, Stripe products and prices, and Supabase Storage images. Only a confirmed Stripe result and local finalization publish the product. Failed or exhausted operations stay `needs_attention` and can be replayed by an authorized operator through `POST /api/admin/catalog-sync/replay`; every replay is audited. Stale preparation uploads enter `cancelling` and are removed from Storage safely.

</details>

### Security architecture

Security is layered across HTTP headers, request origin checks, the identity boundary, database grants, and storage policies.

<details>
<summary>Headers, origin checks, database privileges, storage, and secret hygiene</summary>

- **Content Security Policy and headers.** `next.config.js` sends a CSP on every response, plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and `Cross-Origin-Opener-Policy: same-origin`.
- **Origin enforcement.** `src/proxy.ts` redirects non-canonical hosts to the canonical origin, rejects cross-origin cookie writes on application APIs, and guards `/admin` and `/orders` routes. Stripe and cron routes rely on their own signatures or bearer secret.
- **Least privilege in PostgreSQL.** Application DML uses `app_runtime`. Migrations authenticate as `app_migrator` and assume `app_owner` only after proving direct DDL is denied. `app_runtime` cannot write immutable event receipts directly. `db:verify` checks schema, grants, and ownership.
- **Storage boundary.** Supabase Data API exposure is empty and hosted GoTrue sign-up is disabled because Better Auth owns accounts. The `product-images` bucket allows public reads only; no client role can write. Uploads use the service role from the server, and the service-role key is withheld from the CLI config-push subprocess.
- **Input validation.** Zod validates request bodies, query parameters, form input, environment configuration, and database row shapes. Upload constraints validate type and size.
- **Secret hygiene.** `.env*` files are ignored except `.env.example`. The admin bootstrap script targets a stable user id instead of an email. When `VERCEL_ENV=production` or `REQUIRE_RELEASE_EVIDENCE=true`, `verify:release` fails if any of the cutover, hosted-exposure, or credential-rotation evidence variables is missing or empty.
- **Canonical URLs.** `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL`, and optional `APP_URL` must share one origin; mismatches fail fast.

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

</details>

### Testing strategy

Tests are split between fast deterministic checks and browser flows that exercise the real store with an AI agent.

<details>
<summary>Unit tests, database checks, browser suite, and static gates</summary>

**Unit, contract, and integration tests.** `npm test` runs the Node.js test runner over `*.test.mjs` files across the repository, including `src/`, `scripts/`, and the repository root. They cover identity and Principal rules, auth flows, checkout snapshots and amount limits, Stripe line items and webhook signatures, fulfillment leases and state transitions, email effects and idempotency, catalog sync state machines and compensation, route contracts, schema validation, and architecture guards.

**Database tests.** CI rehearses the existing-database cutover against PostgreSQL 15 with `node --test scripts/database/cutover-postgres.integration.test.mjs`. `npm run db:verify` checks live schema, roles, ownership, and privileges. `npm run db:verify-concurrency` exercises fulfillment concurrency guarantees against a configured database.

**End-to-end browser tests.** `tests/` contains an `e2e` suite that drives the running store in a real browser. Goals describe what a shopper wants, and an agent (Claude through the Claude Code CLI) performs the steps. Store state such as cart lines, saved items, and session ownership is checked exactly through the API. Some tests run without an agent with `npm exec -- e2e run --exclude-tag agent`.

```bash
# Start the app first, then run the suite against the same origin:
E2E_APP_URL=http://localhost:3000 npm run test:e2e
```

| Variable | Effect |
| --- | --- |
| `E2E_APP_URL` | Store origin under test; default `http://localhost:3000` |
| `E2E_ALLOW_WRITES=1` | Enable tests that write data; use only against a disposable database |
| `E2E_USER_CUSTOMER_USERNAME` / `_PASSWORD` | Shopper with past orders for order pages |
| `E2E_USER_ADMIN_USERNAME` / `_PASSWORD` | Admin account for product forms |
| `E2E_MODEL` | Model used by the CLI agent; default `sonnet` |

**Static quality gates.** `npm run typecheck`, `npm run lint`, `npm run verify:architecture`, `npm run verify:release`, `npm run doctor` (React Doctor), Drizzle schema checks, dependency audits, and `git diff --check`.

</details>

### Error handling and reliability

Failures are classified as retryable or permanent. Nothing is silently dropped, and partial states stay visible for an operator.

<details>
<summary>Route errors, retries, leases, email delivery, and startup validation</summary>

- **Route handlers** map domain errors to explicit HTTP statuses and return stable JSON messages without leaking internals. Unexpected failures return generic messages and log details server-side.
- **Checkout** is idempotent per checkout intent and retries Stripe concurrency conflicts. A user with an already-open session gets that URL instead of a duplicate.
- **Webhooks** verify the Stripe signature, store an immutable receipt, respond before scheduled work, and retry on registration failure. The background worker is not awaited by the webhook response.
- **Leases and retries** prevent two workers from processing the same row. Expired leases are recovered by the cron sweep.
- **Email delivery** is at-least-once with a Resend `Idempotency-Key` scoped to the store host, so a retry within 24 hours is not delivered twice. Permanent refusals go to `needs_attention` for a deliberate replay.
- **Catalog mutations** never publish partially. Stale preparation uploads are compensated, and cleanup failures remain retryable.
- **Startup validation** fails closed on mismatched Google auth flags, missing Google credentials when enabled, invalid optional `APP_URL`, or an invalid emulator URL in production.
- **UI fallbacks** include route error boundaries, not-found pages, loading skeletons, and visible merchant placeholders instead of invented shipping or return policies.

</details>

---

## Getting started

### Prerequisites

- **Node.js 24** (the version used in CI) and npm
- **PostgreSQL 15 or newer**, typically through [Supabase](https://supabase.com)
- A **Stripe** account, or the local `emulate` Stripe emulator for development
- A **Resend** account and verified sending domain for email; development prints emails without a key

### Installation

```bash
git clone https://github.com/hulamanisrinish-cpu/shop-pilot-ai.git
cd shop-pilot-ai
npm install
cp .env.example .env.local
```

Fill `.env.local` with local or sandbox credentials. Never commit `.env.local`; it is ignored by `.gitignore`.

### Database setup

For a fresh database:

```bash
# 1. Provision roles and schema as described in the cutover runbook, then:
npm run db:migrate
npm run db:verify
ADMIN_USER_ID=<better-auth-user-id> npm run auth:bootstrap-admin
```

For an existing or hosted database, follow [docs/runbooks/database-cutover.md](docs/runbooks/database-cutover.md) instead of applying ad-hoc schema changes.

- `npm run db:generate` — generate a reviewed Drizzle migration
- `npm run db:migrate` — apply migrations as `app_migrator`, then `SET ROLE app_owner`
- `npm run db:verify` — verify schema, roles, ownership, and privileges
- `npm run db:studio` / `npm run db:pull` — Drizzle Kit tools through the owner session
- `npm run db:mark-cutover` — record applied migrations after an approved cutover
- `npm run db:apply-hosted` / `npm run db:verify-hosted` — push and verify hosted Supabase exposure settings and Storage policies
- `npm run db:push` — disabled by design

Hosted Supabase setup requires running `supabase/migrations/20261122000000_product_images_storage_policies.sql` once as `postgres` in the SQL editor before `db:apply-hosted`.

### Run locally

```bash
npm run dev
```

Open <http://localhost:3000>. For a local Stripe emulator:

```bash
npx emulate --service stripe
# then set STRIPE_EMULATOR_URL=http://localhost:4000 in .env.local
```

### Environment variable reference

The application variables are listed in [`.env.example`](.env.example). Never put real values in tracked files.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL` | Public canonical origin; must match |
| `APP_URL` | Optional server-only canonical origin override; must match the above |
| `DATABASE_URL` | Runtime PostgreSQL connection as `app_runtime` |
| `MIGRATION_DATABASE_URL` | Migration connection as `app_migrator`; do not include `role=` |
| `VERIFY_DATABASE_URL` | Least-privileged connection for `db:verify` |
| `AUTH_DATABASE_LAYOUT` | Must be `app_private` for the standard layout |
| `BETTER_AUTH_SECRET` | Session signing secret |
| `ADMIN_USER_ID` | Better Auth user id promoted by `auth:bootstrap-admin` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google OAuth credentials |
| `GOOGLE_AUTH_ENABLED`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Must both be `true` or both `false` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe API, webhook verification, and client key |
| `STRIPE_EMULATOR_URL` | Loopback emulator URL in development only; rejected in production |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email delivery and sender identity |
| `EMAIL_CONTACT_TO` | Merchant notification recipient; falls back to `ADMIN_EMAIL` |
| `CRON_SECRET` | Bearer secret for `/api/cron/*` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project URL and public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Storage uploads and hosted verification |
| `SUPABASE_PROJECT_REF`, `SUPABASE_ACCESS_TOKEN` | Hosted config push through `db:apply-hosted` |
| `SUPABASE_PASSWORD` | Local Supabase role bootstrap password |
| `RELEASE_CUTOVER_EVIDENCE`, `RELEASE_HOSTED_EXPOSURE_EVIDENCE`, `RELEASE_CREDENTIAL_ROTATION_EVIDENCE` | Evidence values required by `verify:release` when `VERCEL_ENV=production` or `REQUIRE_RELEASE_EVIDENCE=true` |
| `ADMIN_BOOTSTRAP_DATABASE_URL` | Temporary legacy-public cutover only |

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `npm run test` | Node.js unit, contract, and integration tests |
| `npm run test:e2e` | Agent-driven browser test suite |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check with `tsc --noEmit` |
| `npm run verify:architecture` | Import-boundary and layering checks |
| `npm run verify:release` | Release evidence gate (enforced for Vercel production builds) |
| `npm run db:generate` | Generate a Drizzle migration |
| `npm run db:migrate` | Apply migrations through the role-aware runner |
| `npm run db:verify` | Verify schema and privileges |
| `npm run db:verify-concurrency` | Fulfillment concurrency verification |
| `npm run db:apply-hosted` / `npm run db:verify-hosted` | Push and verify hosted Supabase exposure |
| `npm run db:mark-cutover` | Record applied migrations after cutover |
| `npm run db:studio` / `npm run db:pull` | Drizzle Kit tools as `app_owner` via the migrator session |
| `npm run auth:bootstrap-admin` | Grant `admin` to `ADMIN_USER_ID` and mark its email verified |
| `npm run doctor` | React Doctor on the full tree |
| `npm run doctor:staged` | React Doctor on staged files (pre-commit hook) |

### Testing

```bash
npm test
npm run typecheck
npm run lint
npm run verify:architecture
npm run verify:release
npm run build
```

### Production build and deployment

```bash
npm run build
npm start
```

Deployment requirements:

- Set all required variables in the hosting environment.
- Point Stripe webhooks at `https://<origin>/api/stripe/webhooks`.
- Run `npm run db:migrate` before shipping code that depends on a new schema.
- Vercel Cron (configured in `vercel.json`) calls `/api/cron/fulfillment` and `/api/cron/catalog-sync` every five minutes with `CRON_SECRET`.
- `npm run vercel-build` runs `verify:release` before `next build`; when `VERCEL_ENV=production` or `REQUIRE_RELEASE_EVIDENCE=true`, it fails until all three `RELEASE_*_EVIDENCE` variables are set to non-empty values.
- Behind a proxy other than Vercel, configure `advanced.ipAddress.ipAddressHeaders` in `src/utils/auth.ts` to a header that the proxy sets and strips.

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| App redirects to `/login` or `/` on protected pages | You are not signed in, or the account lacks the needed capability. Sign in with a verified account; promote an admin with `auth:bootstrap-admin`. |
| Sign-up succeeds but sign-in is refused | Email verification is required. Open the verification link, or reset the password to receive a new link. |
| Verification or reset email never arrives | In development without `RESEND_API_KEY`, emails print in the terminal. In production, configure `RESEND_API_KEY` and a verified `EMAIL_FROM` domain. |
| `/api/cron/*` returns 401 or 503 | Send `Authorization: Bearer <CRON_SECRET>`; without `CRON_SECRET` configured the route returns 503. |
| Checkout fails with 400 or 401 | The request needs a signed-in session, owned cart items, at most 100 lines, and a valid EUR total. Check the session and cart. |
| Webhook returns 400 signature error | `STRIPE_WEBHOOK_SECRET` does not match the endpoint signing secret, or the raw body was modified. |
| Webhook returns 500 "not configured" | `STRIPE_WEBHOOK_SECRET` is missing in the environment. |
| `db:migrate` fails authentication or permission checks | `MIGRATION_DATABASE_URL` must authenticate as `app_migrator` without `role=`. Follow the cutover runbook for role setup. |
| `db:verify` reports a grant or ownership mismatch | Re-run the role bootstrap and approved migrations; do not edit grants ad hoc. |
| Fulfillment or catalog operation is stuck | Inspect `needs_attention` rows and replay through the admin replay endpoints with a reason. Replay is audited. |
| Production build fails on `verify:release` | Set all three `RELEASE_*_EVIDENCE` variables to non-empty values in the Vercel production environment, or set `REQUIRE_RELEASE_EVIDENCE=true` only when you intend to enforce the gate. |
| Images from Supabase do not load | Check `NEXT_PUBLIC_SUPABASE_URL`, the `product-images` bucket, and the public Storage read policy. |
| Login rate limit reached behind a non-Vercel proxy | Configure the proxy IP header in `src/utils/auth.ts`; Vercel already overwrites `X-Forwarded-For`. |

## Roadmap

### Implemented in this repository

- [x] Catalog, search, categories, product pages, and help content
- [x] Email-verified authentication with reset and optional Google sign-in
- [x] Session-scoped bag and wishlist with authenticated APIs
- [x] Server-priced Stripe Checkout with durable checkout intents
- [x] Durable fulfillment with webhook receipts, leases, retries, and email effects
- [x] Order history, owned result page, and order status timeline display
- [x] Admin product create, edit, and archive with Stripe and Storage sync
- [x] Operator replay endpoints with audit trails
- [x] Least-privilege PostgreSQL roles, schema verifier, and cutover runbook
- [x] Unit, contract, integration, and agent-driven browser tests
- [x] CI with tests, PostgreSQL 15 rehearsal, static gates, audit, and build

### Planned or not implemented

These items are commonly associated with the ShopPilot AI name but are **not present in the source code today**:

- [ ] AI shopping assistant or product recommendation chat
- [ ] Google Gemini or other LLM integration in the application runtime
- [ ] Razorpay or additional payment providers
- [ ] Docker or container deployment assets
- [ ] Storefront branding configuration UI (the current wordmark is `Store`)

## Contributing

Contributions are welcome through forks and pull requests. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first.

- Open an issue before a large feature, architecture change, migration, auth change, or new external integration.
- Use Conventional Commits and keep each pull request focused on one outcome.
- Never include credentials, tokens, customer data, or production configuration.
- Use reviewed Drizzle migrations; do not use `db:push` or modify hosted data.
- Run the validation baseline in [CONTRIBUTING.md](CONTRIBUTING.md) before requesting review.

## Documentation and links

| Document | Contents |
| --- | --- |
| [CONTEXT.md](CONTEXT.md) | Shared domain language in Spanish: Principal, event receipt, fulfillment work, catalog sync |
| [docs/architecture/verifiable-auth-data-fulfillment.md](docs/architecture/verifiable-auth-data-fulfillment.md) | Identity, data, fulfillment, catalog sync, and deployment architecture |
| [docs/architecture/acceptance-evidence.md](docs/architecture/acceptance-evidence.md) | Acceptance evidence index |
| [docs/runbooks/database-cutover.md](docs/runbooks/database-cutover.md) | Fresh and existing-database cutover runbook |
| [docs/security/dependency-audit-2026-10-06.md](docs/security/dependency-audit-2026-10-06.md) | Dependency audit record |
| [DESIGN.md](DESIGN.md) | Store design system and interaction rules |
| [SECURITY.md](SECURITY.md) | Vulnerability reporting process |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contribution workflow and validation |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | CI pipeline definition |

GitHub links:

- Repository: <https://github.com/hulamanisrinish-cpu/shop-pilot-ai>
- Issues: <https://github.com/hulamanisrinish-cpu/shop-pilot-ai/issues>
- Pull requests: <https://github.com/hulamanisrinish-cpu/shop-pilot-ai/pulls>
- Security advisories: <https://github.com/hulamanisrinish-cpu/shop-pilot-ai/security/advisories>

---

## License

MIT. See [LICENSE](LICENSE).

This project is based on the MIT-licensed `ecommerce-template` by Marcos Penelas Cámara. The original copyright notice is preserved in [LICENSE](LICENSE):

> Copyright (c) 2024 Marcos Penelas Cámara
