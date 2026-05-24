# Finance

Personal expense tracker for ICICI and Kotak. Multi-user (self + family). Stocks come later.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind
- Supabase (Postgres + Auth + RLS)
- `papaparse` for ICICI CSV, `xlsx` (SheetJS) for Kotak XLS
- Hosted on Vercel free tier

## v1 scope

- Google sign-in via Supabase Auth
- Upload ICICI CSV / Kotak XLS, parse, dedupe, commit to Postgres
- Rules-based categorization (~30 seed rules for Indian merchants)
- Transactions list with filters
- Dashboard: spend by category, trend, top merchants
- PWA installable on Pixel and (future) iPhone

DBS Bank, stock tracking, and email cleanup are deferred.

## Setup

### 1. Install dependencies

```powershell
npm install
```

### 2. Create a Supabase project

1. Go to https://supabase.com → New project (free tier).
2. In the SQL editor, paste and run `supabase/schema.sql`.
3. Auth → Providers → enable Google. Add the OAuth client per Supabase docs.

### 3. Configure environment

Copy `.env.example` to `.env.local` and fill in values from Supabase project settings → API.

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # only used for trusted server actions
```

### 4. Seed your user

After signing in once, find your user UUID in Supabase → Authentication → Users, then run `supabase/seed.sql` with `:user_id` replaced (see comments in that file).

### 5. Run

```powershell
npm run dev
```

Open http://localhost:3000.

## Project layout

```
src/
  app/                  Next.js routes
    page.tsx            home
    dashboard/
    upload/
    transactions/
    rules/
  lib/
    types.ts            shared types
    parsers/
      icici.ts          ICICI CSV
      kotak.ts          Kotak XLS
      index.ts          parser registry
    rules.ts            rules engine
    dedupe.ts           SHA-256 dedupe hash
    supabase/
      client.ts         browser client
      server.ts         server component client
supabase/
  schema.sql            tables + RLS
  seed.sql              default categories + Indian merchant rules
```

## Roadmap

- **Week 1** ✅ Scaffold, ICICI parser, schema
- **Week 2** Kotak parser polish, rules CRUD UI, upload flow end-to-end
- **Week 3** Dashboard charts, budgets, PWA polish, deploy to Vercel
- **Phase 2** DBS PDF parser, stock portfolio, Gmail bill parsing
