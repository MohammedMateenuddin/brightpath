-- BrightPath Online Tuition — Supabase (PostgreSQL) Schema
-- Run this once in your Supabase Dashboard -> SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Users (tutor & parent accounts; no public signup)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null unique,
  phone text not null default '',
  password_hash text not null,
  role text not null check (role in ('tutor', 'parent')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_users_email_lower on public.users (lower(email));

-- 2. Demo requests (public form, rate-limited on Express API)
create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(trim(parent_name)) between 2 and 100),
  student_name text not null check (char_length(trim(student_name)) between 2 and 100),
  student_class integer not null check (student_class between 1 and 10),
  subject text not null check (char_length(trim(subject)) between 1 and 50),
  phone text not null check (char_length(trim(phone)) between 8 and 20),
  preferred_date date not null,
  preferred_time text not null check (char_length(trim(preferred_time)) between 2 and 40),
  consent boolean not null check (consent = true),
  status text not null default 'New' check (status in ('New', 'Scheduled', 'Done', 'Enrolled')),
  tutor_notes text not null default '' check (char_length(tutor_notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_demo_requests_status_created
  on public.demo_requests (status, created_at desc);

-- 3. Students (linked to a parent user)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  student_class integer not null check (student_class between 1 and 10),
  subjects text[] not null default '{}',
  parent_id uuid not null references public.users (id) on delete restrict,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_parent_id on public.students (parent_id);

-- 4. Attendance (one entry per student + date + subject)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  date date not null,
  subject text not null check (char_length(trim(subject)) between 1 and 50),
  status text not null check (status in ('Present', 'Absent', 'Late')),
  recorded_by uuid not null references public.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, date, subject)
);

create index if not exists idx_attendance_student_date
  on public.attendance (student_id, date desc);

-- 5. Test scores
create table if not exists public.test_scores (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  subject text not null check (char_length(trim(subject)) between 1 and 50),
  title text not null check (char_length(trim(title)) between 1 and 120),
  score numeric(6, 2) not null check (score >= 0),
  max_score numeric(6, 2) not null check (max_score >= 1 and score <= max_score),
  date date not null,
  recorded_by uuid not null references public.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_test_scores_student_date
  on public.test_scores (student_id, date asc);

-- 6. Homework
create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  subject text not null check (char_length(trim(subject)) between 1 and 50),
  title text not null check (char_length(trim(title)) between 1 and 160),
  due_date date not null,
  status text not null default 'Pending' check (status in ('Pending', 'Submitted', 'Completed', 'Missed')),
  recorded_by uuid not null references public.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_homework_student_status_due
  on public.homework (student_id, status, due_date asc);

-- 7. Remarks
create table if not exists public.remarks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  subject text not null default '',
  text text not null check (char_length(trim(text)) between 1 and 400),
  date date not null,
  recorded_by uuid not null references public.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_remarks_student_created
  on public.remarks (student_id, created_at desc);

-- Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'users',
    'demo_requests',
    'students',
    'attendance',
    'test_scores',
    'homework',
    'remarks'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl,
      tbl
    );
  end loop;
end $$;

-- Lock down direct browser access via Supabase anon key.
-- Only our Express backend (using SUPABASE_SERVICE_ROLE_KEY) accesses these tables.
alter table public.users enable row level security;
alter table public.demo_requests enable row level security;
alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.test_scores enable row level security;
alter table public.homework enable row level security;
alter table public.remarks enable row level security;
