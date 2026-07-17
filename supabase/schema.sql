-- Matrex Production Schedule — Supabase schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query) once
-- your project is created.

create extension if not exists pgcrypto;

-- ============================================================
-- program_entries: master Production Schedule, one row per job/program
-- ============================================================
create table if not exists program_entries (
  id uuid primary key default gen_random_uuid(),
  job_number text not null,
  target_finish_date date not null,
  material text not null default '',
  finish_part_name text not null default '',
  program_name text not null,
  part_qty integer not null default 0,
  sheet_qty integer not null default 0,
  comment text,
  sheets_cut_cumulative integer not null default 0,
  parts_bent_cumulative integer not null default 0,
  cut_status text not null default 'Not Started'
    check (cut_status in ('Not Started', 'In Progress', 'Completed')),
  bent_status text not null default 'Not Started'
    check (bent_status in ('Not Started', 'In Progress', 'Completed')),
  completed_status text not null default 'Not Started'
    check (completed_status in ('Not Started', 'In Progress', 'Completed')),
  week_label text not null,
  created_at timestamptz not null default now()
);

create index if not exists program_entries_job_number_idx on program_entries (job_number);
create index if not exists program_entries_program_name_idx on program_entries (program_name);
create index if not exists program_entries_week_label_idx on program_entries (week_label);

-- ============================================================
-- daily_entries: append-only daily production log
-- ============================================================
create table if not exists daily_entries (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null default current_date,
  job_number text not null,
  program_name text not null,
  sheets_cut_today integer not null default 0,
  parts_bent_today integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists daily_entries_job_program_idx
  on daily_entries (job_number, program_name);

-- ============================================================
-- Realtime: enable change broadcasts for the schedule table so the
-- Production Schedule / Weekly Schedule pages update live.
-- ============================================================
alter publication supabase_realtime add table program_entries;

-- ============================================================
-- Row Level Security
-- No auth is used yet (single shared internal tool per the build spec).
-- These permissive policies allow the anon key full read/write access.
-- Tighten this (e.g. require authenticated role) if/when login is added.
-- ============================================================
alter table program_entries enable row level security;
alter table daily_entries enable row level security;

create policy "anon full access" on program_entries
  for all using (true) with check (true);

create policy "anon full access" on daily_entries
  for all using (true) with check (true);
