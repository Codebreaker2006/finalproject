# Fitness Log

A small webapp built from your `fitness.cpp` / `fitness.h`: a one-time
survey covering every field on the C++ `User` class (sex, activity level,
meal type, exercise category, units, weight, height), then a dashboard
with dedicated **BMI** and **Ideal weight** sections that calculate
instantly from your saved data.

No accounts or login — this is a single-user app. Whoever has the URL sees
and edits the same data (one row in the database).

Stack: Next.js (App Router) + TypeScript + Prisma/Postgres + Tailwind.
See `native/README.md` for how this relates to the original C++ files.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Get a free Postgres database — the fastest option is
   [Neon](https://neon.tech) or [Vercel Postgres](https://vercel.com/storage/postgres).
   Copy `.env.example` to `.env` and fill in `DATABASE_URL`.
3. Push the schema to your database:
   ```bash
   npm run db:push
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` — it'll send you straight to the survey
   the first time, and to the dashboard after that.

## Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, "Add New Project" and import the repo.
3. Add one environment variable in the Vercel project settings:
   - `DATABASE_URL` — your Postgres connection string (Vercel Postgres,
     Neon, Supabase, etc. all work — just use a real Postgres, not SQLite,
     since Vercel's serverless functions don't have durable local disk)
4. Deploy. Vercel runs `npm run build`, which runs `prisma generate` and
   `next build`.
5. After the first deploy, run `npx prisma db push` once (locally, pointed
   at the production `DATABASE_URL`) to create the table.

## How it's organized

- `src/lib/fitness.ts` — the calculation logic, ported from `fitness.cpp`
- `src/app/survey` — the onboarding questionnaire (one write to the DB)
- `src/app/dashboard` — Profile / BMI / Ideal weight tabs
- `src/app/api/profile` — loads/saves the single Profile row
- `prisma/schema.prisma` — the `Profile` table (one singleton row)
- `native/` — your original C++ files, minimally extended with
  `serialize()`/`deserialize()`
