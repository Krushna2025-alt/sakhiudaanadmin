-- =====================================================================
-- SAKHI UDAAN ADMIN PANEL — FUTURE SUPABASE SCHEMA
-- Run this ONLY when you are ready to connect the Admin Panel to the
-- main Sakhi Udaan website.
-- =====================================================================

-- 1. Paid Brand Advertisements shown on Main Sakhi Udaan Website
create table if not exists public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null,
  company_email text not null,
  product_title text not null,
  tagline text default '',
  placement text not null default 'Home Mid-Banner',
  banner_image text default '',
  target_url text default '',
  start_date date not null,
  end_date date not null,
  duration_days integer not null default 15,
  price_inr numeric not null default 0,
  payment_status text not null default 'Pending' check (payment_status in ('Paid', 'Pending', 'Invoice Sent')),
  status text not null default 'Scheduled' check (status in ('Active', 'Scheduled', 'Paused', 'Expired')),
  impressions integer not null default 0,
  clicks integer not null default 0,
  notes text default '',
  created_at timestamptz not null default now()
);

-- 2. Incoming Company / Brand Advertisement Inquiry Mails
create table if not exists public.brand_inquiries (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_person text default '',
  sender_email text not null,
  phone text default '',
  subject text not null,
  message text not null,
  requested_placement text default 'Home Mid-Banner',
  requested_duration_days integer default 15,
  proposed_budget_inr numeric default 0,
  status text not null default 'Unread' check (status in ('Unread', 'Replied', 'Converted', 'Archived')),
  replies jsonb default '[]'::jsonb,
  received_at timestamptz not null default now()
);

-- 3. Global Main Site Feature Toggles & Settings
create table if not exists public.site_settings (
  id text primary key default 'main',
  maintenance_mode boolean default false,
  show_ads_on_main_site boolean default true,
  smart_match_enabled boolean default true,
  community_chat_enabled boolean default true,
  sakhi_ai_enabled boolean default true,
  profit_calculator_enabled boolean default true,
  announcement_enabled boolean default true,
  announcement_text text default '',
  support_email text default 'support@sakhiudaan.org',
  ad_sales_email text default 'ads@sakhiudaan.org',
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.ad_campaigns enable row level security;
alter table public.brand_inquiries enable row level security;
alter table public.site_settings enable row level security;

-- Public read policy so the Main Sakhi Udaan website can fetch active ads & site settings
create policy "Public can view active ads"
  on public.ad_campaigns for select
  using (status = 'Active' and start_date <= current_date and end_date >= current_date);

create policy "Public can submit brand ad inquiry"
  on public.brand_inquiries for insert
  with check (true);

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);
