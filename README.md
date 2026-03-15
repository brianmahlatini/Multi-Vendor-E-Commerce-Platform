# Multi-Vendor E-Commerce Platform

A production-grade multi-vendor marketplace built with Next.js App Router. Includes SSR catalog pages, advanced filtering, Stripe Checkout, Clerk authentication, vendor dashboards, and PostgreSQL via Prisma.

> Status: Working end-to-end in **test mode**. Switch to Stripe Live keys to accept real payments.

---

## Stack
- **Frontend**: Next.js (App Router), Tailwind CSS, Zustand
- **Backend**: Next.js Route Handlers, Prisma ORM
- **Database**: PostgreSQL (Docker)
- **Auth**: Clerk
- **Payments**: Stripe Checkout
- **Infra**: Docker, Docker Compose

---

## Core Features
- Product catalog + advanced filters
- Product details with image gallery
- Cart (Zustand, persisted)
- Checkout (Stripe)
- Order history
- Vendor dashboard
- SSR + SEO basics (sitemap/robots)
- Image optimization
- Caching + revalidation

---

## Project Structure
```
multi-vendor-ecommerce/
├─ prisma/
│  ├─ schema.prisma         # Data model
│  ├─ seed.ts               # Seed data
│  └─ migrations/           # Generated migrations
│
├─ src/
│  ├─ app/
│  │  ├─ api/
│  │  │  ├─ checkout/route.ts        # Stripe Checkout session creation
│  │  │  └─ webhooks/stripe/route.ts # Stripe webhook handler
│  │  ├─ cart/page.tsx               # Cart page
│  │  ├─ checkout/page.tsx           # Checkout UI
│  │  ├─ orders/page.tsx             # Order history (auth)
│  │  ├─ products/
│  │  │  ├─ page.tsx                 # Catalog + filters
│  │  │  └─ [id]/page.tsx            # Product detail
│  │  ├─ sign-in/[[...sign-in]]/page.tsx
│  │  ├─ sign-up/[[...sign-up]]/page.tsx
│  │  ├─ vendor/page.tsx             # Vendor dashboard (auth)
│  │  ├─ layout.tsx                  # App shell
│  │  ├─ page.tsx                    # Home
│  │  ├─ robots.ts                   # Robots
│  │  └─ sitemap.ts                  # Sitemap
│  │
│  ├─ components/
│  │  ├─ Header.tsx
│  │  ├─ Footer.tsx
│  │  ├─ ProductCard.tsx
│  │  ├─ AddToCartButton.tsx
│  │  └─ Filters.tsx
│  │
│  ├─ lib/
│  │  ├─ prisma.ts                   # Prisma client
│  │  ├─ stripe.ts                   # Stripe SDK setup
│  │  ├─ data.ts                     # Data access helpers
│  │  └─ utils.ts                    # Helpers
│  │
│  ├─ store/
│  │  └─ cart.ts                     # Zustand cart store
│  │
│  └─ proxy.ts                       # Clerk middleware (Next 16+)
│
├─ public/
├─ docker-compose.yml
├─ Dockerfile
├─ .env
├─ .env.example
├─ .env.local
└─ package.json
```

---

## Environment Variables
Create `.env.local` from `.env.example` and fill in values.

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5435/multi_vendor"

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Note:** `.env` is used by Prisma CLI. Keep `DATABASE_URL` in `.env` and `.env.local` consistent.

---

## Local Development
### 1) Install dependencies
```
npm install
```

### 2) Start PostgreSQL
```
docker compose up -d db
```

### 3) Run migrations
```
npx prisma migrate dev --name init
```

### 4) Seed data
```
npm run db:seed
```

### 5) Start dev server
```
npm run dev
```

Open http://localhost:3000

---

## Stripe Checkout (Test Mode)
Use Stripe test card in checkout:
- **Card**: `4242 4242 4242 4242`
- **Expiry**: any future date
- **CVC**: any 3 digits

---

## Stripe Live Mode (Real Payments)
To accept real payments:
1. Activate Stripe account (KYC)
2. Switch to **Live mode** in Stripe dashboard
3. Replace keys in `.env.local`:
   - `pk_live_...` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `sk_live_...` → `STRIPE_SECRET_KEY`
4. Create **live** webhook and set `STRIPE_WEBHOOK_SECRET`
5. Restart the app

---

## Auth (Clerk)
- Sign-in / sign-up routes are already wired.
- Protected routes: `/orders`, `/checkout`, `/vendor`
- Middleware proxy is in `src/proxy.ts` (Next 16+)

---

## Prisma Schema Highlights
- Users, Vendors, Categories, Products, ProductImages
- Orders + OrderItems
- Product tags (string[])

---

## Common Issues
### 1) Prisma engine error / missing DB
Make sure DB is running on port `5435`, and `.env` has the correct `DATABASE_URL`.

### 2) Next.js workspace root warning
You have multiple lockfiles. You can:
- Delete the root `C:\Users\l14\package-lock.json`, OR
- Set `turbopack.root` in `next.config.ts`

### 3) Stripe checkout redirects back home
Stripe URLs must redirect with `window.location.href`, not `router.push`.

---

## Scripts
```
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Migrate DB
npm run prisma:studio    # Prisma Studio
npm run db:seed          # Seed sample data
```

---

## Deployment (Docker)
```
docker compose up --build
```
This starts both the app and Postgres. Make sure environment variables are set in your deployment environment.

---

## Next Steps / Production Hardening
- Admin/Vendor CRUD UI for products, categories, inventory
- Inventory decrement on successful payment
- Refund flows
- Audit logs + monitoring
- Rate limiting and API protection
- CI/CD
- Tests (unit, integration, e2e)

---

## License
MIT (or replace with your preferred license)
