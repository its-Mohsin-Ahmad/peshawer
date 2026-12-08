-- =============================================================================
-- PESHAWER REAL ESTATE (peshawars.com) - Supabase PostgreSQL Schema & RLS
-- =============================================================================

-- Helper function to check if current JWT belongs to an Admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'info@peshawars.com',
    false
  );
$$;

-- 1. Properties
create table if not exists public.properties (
  id text primary key,
  title text not null,
  slug text not null unique,
  purpose text not null,
  category text not null,
  price_pkr bigint not null default 0,
  location text not null default '',
  address text not null default '',
  city text not null default 'Peshawar',
  area numeric not null default 0,
  area_unit text not null default 'Marla',
  bedrooms int,
  bathrooms int,
  featured boolean not null default false,
  published boolean not null default true,
  status text not null default 'Available',
  featured_image text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  year_built int,
  parking_spaces int,
  verified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id text primary key,
  name text not null,
  slug text not null unique,
  location text not null default '',
  city text not null default 'Peshawar',
  tagline text not null default '',
  description text not null default '',
  cover_image text not null default '',
  hero_image text not null default '',
  render_building_image text not null default '',
  has_video boolean not null default false,
  video_url text,
  video_poster text,
  video_title text,
  video_description text,
  gallery jsonb not null default '{"all":[],"exterior":[],"interior":[]}'::jsonb,
  apartments jsonb not null default '[]'::jsonb,
  amenities jsonb not null default '[]'::jsonb,
  status text not null default 'Booking Open',
  verified_approval text,
  featured boolean not null default false,
  published boolean not null default true,
  construction_progress int default 0,
  construction_status text,
  construction_last_updated text,
  construction_progress_published boolean default true,
  construction_description text,
  construction_photos jsonb default '[]'::jsonb,
  progress_history jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Hero Slides
create table if not exists public.hero_slides (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  image text not null,
  cta_primary_text text not null default '',
  cta_primary_link text not null default '/',
  cta_secondary_text text not null default '',
  cta_secondary_link text not null default '/',
  active boolean not null default true,
  sort_order int not null default 1
);

-- 4. Page Heroes
create table if not exists public.page_heroes (
  page_path text primary key,
  page_name text not null,
  title text not null,
  subtitle text not null default '',
  image text not null,
  overlay_opacity numeric default 0.5
);

-- 5. Inquiries (Public Insert, Admin Manage)
create table if not exists public.inquiries (
  id text primary key,
  name text not null,
  phone text not null,
  email text not null default '',
  item_type text not null default 'general',
  item_title text not null default '',
  item_id text,
  preferred_contact text not null default 'phone',
  message text not null default '',
  status text not null default 'New',
  internal_notes text,
  created_at timestamptz not null default now()
);

-- 6. Appointments (Public Insert, Admin Manage)
create table if not exists public.appointments (
  id text primary key,
  name text not null,
  phone text not null,
  email text not null default '',
  project_name text not null default '',
  preferred_date text not null default '',
  preferred_time text not null default '',
  notes text,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

-- 7. Contact Messages (Public Insert, Admin Manage)
create table if not exists public.contact_messages (
  id text primary key,
  full_name text not null,
  email text not null default '',
  phone text not null default '',
  subject text not null default '',
  message text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. Blogs
create table if not exists public.blogs (
  id text primary key,
  title text not null,
  slug text not null unique,
  category text not null default 'Market Guides',
  excerpt text not null default '',
  content text not null default '',
  cover_image text not null default '',
  author text not null default 'PESHAWER REAL ESTATE',
  published_at text not null default '',
  reading_time text not null default '5 min read',
  published boolean not null default true
);

-- 9. Testimonials
create table if not exists public.testimonials (
  id text primary key,
  name text not null,
  role text not null default '',
  feedback text not null default '',
  project_name text not null default '',
  avatar text,
  rating int not null default 5,
  date text not null default '',
  approved boolean not null default true
);

-- 10. Site Settings (Singleton row id='default')
create table if not exists public.site_settings (
  id text primary key default 'default',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 11. Audit Logs (Admin Only)
create table if not exists public.audit_logs (
  id text primary key,
  timestamp timestamptz not null default now(),
  action text not null,
  actor text not null default 'Admin',
  details text not null default ''
);

-- 12. User Profiles
create table if not exists public.profiles (
  id text primary key,
  auth_uid uuid unique,
  full_name text not null,
  email text not null unique,
  phone text default '',
  avatar_url text,
  city text default 'Peshawar',
  address text default 'Peshawar, Khyber Pakhtunkhwa',
  role text not null default 'customer',
  provider text default 'email',
  saved_property_ids jsonb not null default '[]'::jsonb,
  owned_property_ids jsonb not null default '[]'::jsonb,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

-- 13. User Appointments
create table if not exists public.user_appointments (
  id text primary key,
  user_id text not null,
  property_or_project_title text not null,
  type text not null default 'Project',
  target_slug text,
  location text not null default '',
  date text not null default '',
  time text not null default '',
  status text not null default 'Pending',
  contact_phone text not null default '',
  message text,
  created_at timestamptz not null default now()
);

-- 14. User Messages
create table if not exists public.user_messages (
  id text primary key,
  user_id text not null,
  sender_name text not null,
  sender_role text not null default 'User',
  avatar text,
  property_title text,
  content text not null,
  timestamp text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 15. User Notifications
create table if not exists public.user_notifications (
  id text primary key,
  user_id text not null,
  title text not null,
  description text not null default '',
  timestamp text not null default 'Just now',
  read boolean not null default false,
  type text not null default 'system',
  link text,
  created_at timestamptz not null default now()
);

-- 16. User Reviews
create table if not exists public.user_reviews (
  id text primary key,
  user_id text not null,
  property_or_project_title text not null,
  rating int not null default 5,
  comment text not null default '',
  date text not null default '',
  status text not null default 'Pending Approval',
  created_at timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================

alter table public.properties enable row level security;
alter table public.projects enable row level security;
alter table public.hero_slides enable row level security;
alter table public.page_heroes enable row level security;
alter table public.inquiries enable row level security;
alter table public.appointments enable row level security;
alter table public.contact_messages enable row level security;
alter table public.blogs enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.profiles enable row level security;
alter table public.user_appointments enable row level security;
alter table public.user_messages enable row level security;
alter table public.user_notifications enable row level security;
alter table public.user_reviews enable row level security;

-- Public Read Policies
drop policy if exists "Public read properties" on public.properties;
create policy "Public read properties" on public.properties for select using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects for select using (true);

drop policy if exists "Public read hero_slides" on public.hero_slides;
create policy "Public read hero_slides" on public.hero_slides for select using (true);

drop policy if exists "Public read page_heroes" on public.page_heroes;
create policy "Public read page_heroes" on public.page_heroes for select using (true);

drop policy if exists "Public read blogs" on public.blogs;
create policy "Public read blogs" on public.blogs for select using (true);

drop policy if exists "Public read testimonials" on public.testimonials;
create policy "Public read testimonials" on public.testimonials for select using (true);

drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings for select using (true);

-- Public Form Submission Policies
drop policy if exists "Public insert inquiries" on public.inquiries;
create policy "Public insert inquiries" on public.inquiries for insert with check (true);

drop policy if exists "Public insert appointments" on public.appointments;
create policy "Public insert appointments" on public.appointments for insert with check (true);

drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages" on public.contact_messages for insert with check (true);

-- Admin Full Management Policies
drop policy if exists "Admin all properties" on public.properties;
create policy "Admin all properties" on public.properties for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all projects" on public.projects;
create policy "Admin all projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all hero_slides" on public.hero_slides;
create policy "Admin all hero_slides" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all page_heroes" on public.page_heroes;
create policy "Admin all page_heroes" on public.page_heroes for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all inquiries" on public.inquiries;
create policy "Admin all inquiries" on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all appointments" on public.appointments;
create policy "Admin all appointments" on public.appointments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all contact_messages" on public.contact_messages;
create policy "Admin all contact_messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all blogs" on public.blogs;
create policy "Admin all blogs" on public.blogs for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all testimonials" on public.testimonials;
create policy "Admin all testimonials" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all site_settings" on public.site_settings;
create policy "Admin all site_settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin all audit_logs" on public.audit_logs;
create policy "Admin all audit_logs" on public.audit_logs for all using (public.is_admin()) with check (public.is_admin());

-- User Profiles & User Dashboard Tables (Users manage own rows, Admin manages all)
drop policy if exists "Users read own or admin all profiles" on public.profiles;
create policy "Users read own or admin all profiles" on public.profiles
  for select using (
    public.is_admin()
    or auth.uid() = auth_uid
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "Users insert own or admin profiles" on public.profiles;
create policy "Users insert own or admin profiles" on public.profiles
  for insert with check (
    public.is_admin()
    or auth.uid() = auth_uid
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "Users update own or admin profiles" on public.profiles;
create policy "Users update own or admin profiles" on public.profiles
  for update using (
    public.is_admin()
    or auth.uid() = auth_uid
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  ) with check (
    public.is_admin()
    or auth.uid() = auth_uid
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "Admin delete profiles" on public.profiles;
create policy "Admin delete profiles" on public.profiles
  for delete using (public.is_admin());

drop policy if exists "Users manage own or admin user_appointments" on public.user_appointments;
create policy "Users manage own or admin user_appointments" on public.user_appointments
  for all using (public.is_admin() or user_id = auth.uid()::text)
  with check (public.is_admin() or user_id = auth.uid()::text);

drop policy if exists "Users manage own or admin user_messages" on public.user_messages;
create policy "Users manage own or admin user_messages" on public.user_messages
  for all using (public.is_admin() or user_id = auth.uid()::text)
  with check (public.is_admin() or user_id = auth.uid()::text);

drop policy if exists "Users manage own or admin user_notifications" on public.user_notifications;
drop policy if exists "Users read own or broadcast notifications" on public.user_notifications;
create policy "Users read own or broadcast notifications" on public.user_notifications
  for select using (public.is_admin() or user_id = auth.uid()::text or user_id = 'all');

drop policy if exists "Users insert or update own notifications" on public.user_notifications;
create policy "Users insert or update own notifications" on public.user_notifications
  for insert with check (public.is_admin() or user_id = auth.uid()::text);

drop policy if exists "Users update own notifications" on public.user_notifications;
create policy "Users update own notifications" on public.user_notifications
  for update using (public.is_admin() or user_id = auth.uid()::text)
  with check (public.is_admin() or user_id = auth.uid()::text);

drop policy if exists "Admin delete notifications" on public.user_notifications;
create policy "Admin delete notifications" on public.user_notifications
  for delete using (public.is_admin());

drop policy if exists "Users manage own or admin user_reviews" on public.user_reviews;
create policy "Users manage own or admin user_reviews" on public.user_reviews
  for all using (public.is_admin() or user_id = auth.uid()::text)
  with check (public.is_admin() or user_id = auth.uid()::text);
