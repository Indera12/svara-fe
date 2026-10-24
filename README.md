# Svara — wear your voice

Full-stack Next.js 15 rebuild of the Svara marketing & e-commerce experience.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3
- PostgreSQL + Prisma ORM
- NextAuth v5 (Auth.js) with credentials + RBAC (ADMIN / CUSTOMER)
- Nodemailer (SMTP) for transactional email
- Zod for validation
- Vercel Blob (optional) for image uploads

## Local setup

```bash
npm install
cp .env.example .env
# Fill in DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, SMTP_*, etc.

npx prisma migrate dev --name init
npm run db:seed

npm run dev
```

Open http://localhost:3000.

## Environment variables

See `.env.example`. Required for local development:

- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — random secret (`openssl rand -base64 32`)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — administrator provisioned by the seed script

## Database

```bash
npm run db:migrate   # run migrations
npm run db:seed      # provision admin + catalog
npm run db:generate  # regenerate Prisma client
```

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — lint
- `npm run typecheck` — TypeScript checks
- `npm run test` — Vitest unit tests

## Deployment (Vercel)

1. Provision a PostgreSQL database (Vercel Postgres / Neon / Supabase).
2. Set all variables from `.env.example` in the Vercel project.
3. Run `prisma migrate deploy` against the production database.
4. Run the seed script once to provision the administrator and catalog.
5. Deploy.

## Security notes

- Admin registration is not public. Administrators are provisioned via the seed script from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- All protected operations enforce server-side role checks; client role is never trusted.
- Orders are never marked paid unless a real payment provider confirms payment. Checkout creates orders with `paymentStatus = UNPAID`.
- No fake revenue, orders, visits or customer records are seeded.
