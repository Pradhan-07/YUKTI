-- ============================================================================
-- Yukti IAS — Initial Supabase Postgres Schema & Storage Buckets
-- ============================================================================

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. User Profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'educator', 'admin')),
  name text not null default '',
  email text,
  phone text,
  avatar_url text,
  auth_provider text not null default 'google' check (auth_provider in ('google', 'phone', 'email')),
  attempt_year text not null default '2027' check (attempt_year in ('2026', '2027', '2028')),
  optional_subject text not null default 'Sociology',
  language text not null default 'Hindi+English' check (language in ('English', 'Hindi', 'Hindi+English')),
  hours_per_day integer not null default 6 check (hours_per_day between 1 and 16),
  onboarding_done boolean not null default false,
  status text not null default 'Active' check (status in ('Active', 'Blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Marketplace Catalog: Educators, Batches, Reviews, Mentors
-- ----------------------------------------------------------------------------
create table if not exists public.educators (
  id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  institute text not null,
  title text not null,
  bio text not null,
  avatar text not null,
  portrait text not null,
  rating numeric(3, 2) not null default 4.8 check (rating between 0 and 5),
  students_count integer not null default 0 check (students_count >= 0),
  experience_years integer not null default 5 check (experience_years >= 0),
  specialties text[] not null default '{}',
  refund_policy_default text not null,
  status text not null default 'approved' check (status in ('approved', 'pending', 'rejected', 'draft', 'changes_requested')),
  commission_percent integer not null default 15 check (commission_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_educators_updated_at
  before update on public.educators
  for each row execute function public.set_updated_at();

create table if not exists public.batches (
  id text primary key,
  slug text not null unique,
  title text not null,
  subtitle text not null,
  featured boolean not null default false,
  is_new boolean not null default false,
  surface text check (surface in ('sky', 'royal', 'black', 'soft-cloud')),
  stage text not null check (stage in ('Foundation', 'Prelims', 'Mains', 'CSAT', 'GS', 'Optional', 'Current affairs', 'Interview')),
  category_tag text not null,
  subject text not null,
  language text not null check (language in ('English', 'Hindi', 'Hindi+English')),
  mode text not null check (mode in ('Live + Recorded', 'Live', 'Recorded')),
  status_chip text not null,
  target_badge text not null,
  start_date text not null,
  validity text not null,
  duration text not null,
  price integer not null check (price >= 0),
  mrp integer not null check (mrp >= 0),
  discount_percent integer not null default 0 check (discount_percent between 0 and 100),
  rating numeric(3, 2) not null default 4.8 check (rating between 0 and 5),
  reviews_count integer not null default 0 check (reviews_count >= 0),
  enrolled_count integer not null default 0 check (enrolled_count >= 0),
  educator_id text not null references public.educators (id) on delete restrict,
  educator_ids text[] not null default '{}',
  institute_name text not null,
  image text not null,
  thumbnail_400 text not null,
  status text not null default 'pending' check (status in ('approved', 'pending', 'rejected', 'draft', 'changes_requested')),
  refund_policy text not null,
  inclusions jsonb not null default '{}'::jsonb,
  highlights text[] not null default '{}',
  weekly_schedule jsonb not null default '{"thisWeek": [], "nextWeek": []}'::jsonb,
  syllabus jsonb not null default '[]'::jsonb,
  demo_lectures jsonb not null default '[]'::jsonb,
  updates jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  compare_specs jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_batches_status_featured on public.batches (status, featured);
create index if not exists idx_batches_stage on public.batches (stage);
create index if not exists idx_batches_educator_id on public.batches (educator_id);

create trigger trg_batches_updated_at
  before update on public.batches
  for each row execute function public.set_updated_at();

create table if not exists public.batch_reviews (
  id text primary key,
  batch_id text not null references public.batches (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  student_name text not null,
  cohort text not null,
  rating numeric(2, 1) not null check (rating between 1 and 5),
  comment text not null,
  educator_reply text,
  review_date text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_batch_reviews_batch_id on public.batch_reviews (batch_id);

create table if not exists public.mentors (
  id text primary key,
  slug text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  role text not null,
  surface text check (surface in ('sky', 'royal', 'black', 'soft-cloud')),
  program_types text[] not null default '{}',
  languages text[] not null default '{}',
  optional_subject text not null,
  portrait text not null,
  rating numeric(3, 2) not null default 4.8 check (rating between 0 and 5),
  mentees_count integer not null default 0 check (mentees_count >= 0),
  experience_summary text not null,
  bio text not null,
  achievements text[] not null default '{}',
  status text not null default 'pending' check (status in ('approved', 'pending', 'rejected', 'draft', 'changes_requested')),
  pricing jsonb not null,
  available_slots jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mentors_status on public.mentors (status);

create trigger trg_mentors_updated_at
  before update on public.mentors
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Coupons, Checkout Add-ons & CMS Settings
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  code text primary key,
  title text not null,
  type text not null check (type in ('percent', 'flat')),
  value integer not null check (value > 0),
  max_discount integer check (max_discount is null or max_discount > 0),
  min_order integer not null default 0 check (min_order >= 0),
  stage_filter text[],
  expired boolean not null default false,
  description text not null,
  usage_count integer not null default 0 check (usage_count >= 0),
  scope text not null default 'global' check (scope in ('global', 'educator')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.checkout_addons (
  id text primary key,
  title text not null,
  description text not null,
  price integer not null check (price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.cms_settings (
  id integer primary key default 1 check (id = 1),
  hero_headline text not null,
  hero_subheadline text not null,
  offer_ticker_items text[] not null default '{}',
  maintenance_mode boolean not null default false,
  allow_demo_checkout boolean not null default true,
  platform_commission_percent integer not null default 15 check (platform_commission_percent between 0 and 100),
  gst_percent integer not null default 18 check (gst_percent between 0 and 50),
  home_faqs jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger trg_cms_settings_updated_at
  before update on public.cms_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Orders, Enrollments, Wishlists, Mentorship Sessions & Counsellor Leads
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  student_name text not null,
  student_contact text not null,
  items jsonb not null,
  addon_ids text[] not null default '{}',
  addons_total integer not null default 0 check (addons_total >= 0),
  mrp_total integer not null check (mrp_total >= 0),
  batch_discount integer not null default 0 check (batch_discount >= 0),
  coupon_code text references public.coupons (code) on delete set null,
  coupon_discount integer not null default 0 check (coupon_discount >= 0),
  gst_amount integer not null default 0 check (gst_amount >= 0),
  total integer not null check (total >= 0),
  payment_method text not null check (payment_method in ('UPI', 'Card', 'Netbanking', 'Wallets', 'EMI')),
  status text not null check (status in ('Completed', 'Pending', 'Failed', 'Refunded')),
  failure_reason text,
  refund_status text not null default 'None' check (refund_status in ('None', 'Requested', 'Refunded')),
  payment_reference text,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user_created on public.orders (user_id, created_at desc);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  batch_id text not null references public.batches (id) on delete cascade,
  order_id text references public.orders (id) on delete set null,
  enrolled_at timestamptz not null default now(),
  unique (user_id, batch_id)
);

create index if not exists idx_enrollments_user on public.enrollments (user_id);

create table if not exists public.wishlists (
  user_id uuid not null references public.profiles (id) on delete cascade,
  batch_id text not null references public.batches (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, batch_id)
);

create table if not exists public.booked_sessions (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  mentor_id text not null references public.mentors (id) on delete restrict,
  order_id text references public.orders (id) on delete set null,
  mentor_name text not null,
  mentor_role text not null,
  program_type text not null,
  tier text not null check (tier in ('Monthly', 'Quarterly', 'Until-exam')),
  slot_id text not null,
  slot_label text not null,
  shared_notes text,
  goal_tracker jsonb not null default '[]'::jsonb,
  feedback_rating integer check (feedback_rating is null or feedback_rating between 1 and 5),
  feedback_comment text,
  booked_at timestamptz not null default now()
);

create index if not exists idx_booked_sessions_user on public.booked_sessions (user_id, booked_at desc);
create index if not exists idx_booked_sessions_mentor_slot on public.booked_sessions (mentor_id, slot_id);

create table if not exists public.counsellor_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  phone text not null,
  preferred_time text not null,
  batch_title text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Student Learning Progress, Notes, Doubts, Tests, Answers & Planner
-- ----------------------------------------------------------------------------
create table if not exists public.lecture_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lecture_id text not null,
  completed boolean not null default false,
  bookmarked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lecture_id)
);

create trigger trg_lecture_progress_updated_at
  before update on public.lecture_progress
  for each row execute function public.set_updated_at();

create table if not exists public.lecture_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lecture_id text not null,
  timestamp_label text not null,
  note_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lecture_notes_user_lecture on public.lecture_notes (user_id, lecture_id, created_at desc);

create table if not exists public.doubts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  batch_id text not null,
  batch_title text not null,
  subject text not null,
  question text not null,
  attachment_path text,
  status text not null default 'Open' check (status in ('Open', 'Answered')),
  sla_note text not null default 'Faculty response within 24h',
  answer text,
  answered_by text,
  assigned_to text,
  upvotes integer not null default 1 check (upvotes >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_doubts_batch_status on public.doubts (batch_id, status, created_at desc);

create table if not exists public.doubt_upvotes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  doubt_id uuid not null references public.doubts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, doubt_id)
);

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  test_id text not null,
  score numeric(6, 2) not null,
  total_marks integer not null check (total_marks > 0),
  accuracy_percent numeric(5, 2) not null check (accuracy_percent between 0 and 100),
  answers jsonb not null default '{}'::jsonb,
  percentile numeric(5, 2),
  rank integer,
  completed_at timestamptz not null default now(),
  unique (user_id, test_id)
);

create table if not exists public.answer_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_title text not null,
  paper text not null,
  word_limit integer not null check (word_limit > 0),
  answer_text text not null,
  attachment_path text,
  status text not null default 'Pending Evaluation' check (status in ('Pending Evaluation', 'Evaluated')),
  marks numeric(4, 1),
  max_marks integer not null default 10 check (max_marks > 0),
  evaluator_comment text,
  model_answer text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_answer_submissions_user on public.answer_submissions (user_id, submitted_at desc);

create table if not exists public.planner_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject text not null,
  kind text not null check (kind in ('Lecture', 'DPP', 'Test', 'Revision')),
  title text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_planner_tasks_user on public.planner_tasks (user_id, created_at desc);

create table if not exists public.current_affairs_bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  article_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, article_id)
);

-- ----------------------------------------------------------------------------
-- 6. Operations, Moderation, Support, Notifications & Audit Trail
-- ----------------------------------------------------------------------------
create table if not exists public.educator_applications (
  id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  institute_name text not null,
  applicant_name text not null,
  email text not null,
  phone text not null,
  subjects text[] not null default '{}',
  kyc_doc_name text not null,
  bank_last4 text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'changes_requested')),
  review_note text,
  submitted_at timestamptz not null default now()
);

create table if not exists public.content_library (
  id text primary key,
  owner_id uuid references public.profiles (id) on delete set null,
  title text not null,
  folder text not null,
  kind text not null check (kind in ('Video', 'PDF Notes', 'DPP Sheet')),
  size_label text not null,
  status text not null default 'Ready' check (status in ('Ready', 'Processing')),
  version text not null default 'v1.0',
  storage_path text,
  uploaded_at text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payouts (
  id text primary key,
  educator_id text references public.educators (id) on delete set null,
  educator_name text not null,
  institute text not null,
  period text not null,
  gross_amount integer not null check (gross_amount >= 0),
  commission_amount integer not null check (commission_amount >= 0),
  net_amount integer not null check (net_amount >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Processed', 'On Hold')),
  utr text,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  user_name text not null,
  role text not null check (role in ('student', 'educator', 'admin')),
  subject text not null,
  category text not null check (category in ('Payment', 'Batch Access', 'Mentorship', 'Technical')),
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  reply text,
  created_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_user on public.support_tickets (user_id, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  target_role text not null check (target_role in ('student', 'educator', 'admin', 'all')),
  target_user_id uuid references public.profiles (id) on delete cascade,
  link_to text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_target on public.notifications (target_role, target_user_id, created_at desc);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text not null,
  role text not null check (role in ('student', 'educator', 'admin')),
  action text not null,
  target text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);

-- ----------------------------------------------------------------------------
-- 7. Supabase Storage Buckets
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'public-assets',
    'public-assets',
    true,
    10485760,
    array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']
  ),
  (
    'study-materials',
    'study-materials',
    false,
    52428800,
    array['application/pdf', 'video/mp4', 'video/webm', 'image/png', 'image/jpeg']
  ),
  (
    'student-submissions',
    'student-submissions',
    false,
    15728640,
    array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  )
on conflict (id) do nothing;
