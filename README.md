# Matrex Production Schedule

Web app replacing the manual production-schedule spreadsheet with four connected pages:

1. **Entry Form** (`/`) — add a new program/job.
2. **Production Schedule** (`/schedule`) — master spreadsheet view of every job.
3. **Weekly Schedule** (`/weekly`) — auto-generated Mon–Fri week views (e.g. "July 20-24").
4. **Daily Production Entry** (`/daily`) — dropdown-driven daily log that updates cut/bent/completed status and hidden progress totals on the schedule views in real time.

Every schedule view has an **Export to Excel (.xlsx)** button.

## Tech stack

- React 19 + Vite + TypeScript, Tailwind CSS v4
- [`react-data-grid`](https://github.com/adazzle/react-data-grid) for the spreadsheet-style grids
- [Supabase](https://supabase.com) (Postgres + REST + realtime) via `@supabase/supabase-js`
- [`xlsx`](https://github.com/SheetJS/sheetjs) (SheetJS) for client-side Excel export
- Deploy target: Vercel

## 1. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase dashboard, open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `program_entries` and `daily_entries` tables, enables realtime on `program_entries`, and sets permissive RLS policies (no login required yet — see "Open questions" below).
3. Go to **Project Settings → API** and copy the **Project URL** and **anon public key**.

## 2. Configure the app

```bash
cp .env.example .env
```

Edit `.env` and fill in the two values from step 1:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

`.env` is git-ignored — never commit real Supabase keys.

## 3. Run locally

```bash
npm install
npm run dev
```

Open the printed local URL. Add a job on the Entry Form, confirm it shows up on the Production Schedule, then log a Daily Production Entry against it and watch the status badges update live on both the Production Schedule and the matching Weekly Schedule tab.

## 4. Build / deploy

```bash
npm run build
```

Deploy to Vercel: import the GitHub repo, set the two `VITE_SUPABASE_*` env vars in the Vercel project settings, and deploy. No server-side code is required — it's a static SPA talking directly to Supabase's REST/realtime API from the browser.

## How the core logic works

- **Week labels** (`src/lib/weekLabel.ts`): weeks run Monday–Friday. A job's `target_finish_date` determines its `week_label`, computed as `"July 20-24"` (same month) or `"July 29 - Aug 2"` (spans months). Recomputed whenever the target date changes.
- **Daily entry → status propagation** (`src/pages/DailyEntry.tsx`, `src/lib/status.ts`): submitting a daily entry inserts an append-only row into `daily_entries`, then adds the day's sheets/parts onto the matching `program_entries` row's cumulative totals and recomputes `cut_status` / `bent_status` / `completed_status`. `completed_status` is `Completed` only when **both** cut and bent are `Completed` — see open question below.
- **Live updates**: `src/hooks/useProgramEntries.ts` subscribes to Postgres changes on `program_entries` via Supabase realtime, so the Production Schedule and Weekly Schedule pages reflect daily entries immediately without a refresh.
- **Hidden columns**: `sheets_cut_cumulative` / `parts_bent_cumulative` are hidden by default on both schedule views behind a "Show progress columns" toggle.

## Known limitation

The daily-entry cumulative update (`DailyEntry.tsx`) does a read-then-write against `program_entries` from the browser. This is fine for the current single/few-user internal-tool scope, but if multiple people log entries for the *same* job/program at the exact same moment, one update could overwrite the other (a race condition). If simultaneous multi-user entry becomes common, move this increment into a Postgres RPC function (`increment` via `SECURITY DEFINER`) so it's atomic server-side.

The `xlsx` (SheetJS) package on npm has two known advisories (prototype pollution, ReDoS) with no released fix on the npm registry — see `npm audit`. Both only matter when *parsing* untrusted spreadsheet input; this app only *writes* exports from trusted app data, so exposure is minimal. If the app later adds "import from Excel," switch to SheetJS's own CDN-hosted patched build first.

## Open questions (flagged in the original spec, using stated defaults for now)

- **"Completed" status**: currently purely automatic (cut + bent both 100%). Confirm whether it instead needs a manual sign-off step.
- **Multi-user concurrent entry**: no login/auth is implemented yet (single shared internal tool). Revisit if multiple people will enter daily data simultaneously — see race-condition note above.
- **Past weeks**: currently stay visible/editable indefinitely. Confirm whether old weeks should be archived after some time.
