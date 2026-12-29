-- Breeze. Supabase Schema + RLS + Realtime + Rich Seed Data
-- Run this entire file inside Supabase Dashboard -> SQL Editor -> New Query.

create extension if not exists "pgcrypto";

-- 1. Serviceable Locations / Neighborhood Zones
create table if not exists public.serviceable_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area_name text not null,
  city text not null default 'Bengaluru',
  latitude double precision not null,
  longitude double precision not null,
  radius_km double precision not null default 6.0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Waitlist for Unserviceable Areas (Screen 04)
create table if not exists public.zone_waitlist (
  id uuid primary key default gen_random_uuid(),
  contact text not null,
  area_label text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

-- 3. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text,
  full_name text not null default 'Breeze Diner',
  email text,
  total_saved integer not null default 0,
  orders_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Delivery Addresses (Collected ONLY at Checkout — Screen 31)
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  label text not null check (label in ('Home', 'Work', 'Other')),
  flat_building text not null,
  landmark text not null default '',
  area_name text not null,
  city text not null default 'Bengaluru',
  instructions text not null default '',
  leave_at_gate boolean not null default false,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Kitchens
create table if not exists public.kitchens (
  id text primary key,
  name text not null,
  tagline text not null,
  cuisines text[] not null default '{}',
  area text not null,
  address text not null,
  distance_km numeric(4,1) not null,
  delivery_mins integer not null,
  rating numeric(2,1) not null default 4.5,
  review_count integer not null default 120,
  is_pure_veg boolean not null default false,
  is_late_night boolean not null default false,
  fssai_license text not null,
  hygiene_grade text not null default 'Grade A+',
  open_hours text not null default '8:00 AM - 11:30 PM',
  avg_savings_per_order integer not null default 120,
  image_key text not null,
  menu_sections text[] not null default '{}',
  map_x_pct numeric(5,2) not null default 50,
  map_y_pct numeric(5,2) not null default 50,
  highlights text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 6. Dishes (Includes transparent elsewhere_price comparison)
create table if not exists public.dishes (
  id text primary key,
  kitchen_id text references public.kitchens(id) on delete cascade not null,
  kitchen_name text not null,
  name text not null,
  short_description text not null,
  category text not null,
  menu_section text not null,
  price integer not null check (price > 0),
  elsewhere_price integer not null check (elsewhere_price >= price),
  is_veg boolean not null default true,
  is_bestseller boolean not null default false,
  is_late_night boolean not null default false,
  is_combo boolean not null default false,
  prep_mins integer not null default 15,
  rating numeric(2,1) not null default 4.6,
  image_key text not null,
  sticker_label text,
  tags text[] not null default '{}',
  customizations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 7. Orders (Realtime enabled for live stage updates without polling)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  display_code text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  kitchen_id text references public.kitchens(id) not null,
  kitchen_name text not null,
  kitchen_area text not null,
  items jsonb not null,
  bill jsonb not null,
  address jsonb not null,
  payment_method text not null default 'UPI',
  upi_handle text not null default '',
  stage text not null default 'confirmed' check (stage in ('confirmed', 'kitchen', 'on_the_way', 'arrived', 'delivered')),
  eta_minutes integer not null default 24,
  delivery_pin text not null default '4829',
  rider_name text not null default 'Karthik N.',
  rider_phone_masked text not null default '+91 98XXX XX412',
  rider_vehicle text not null default 'KA 03 EV 2219',
  leave_at_gate boolean not null default false,
  invoice_number text not null,
  rating integer check (rating between 1 and 5),
  rating_tags text[] not null default '{}',
  feedback text not null default '',
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

-- Row Level Security
alter table public.serviceable_zones enable row level security;
alter table public.zone_waitlist enable row level security;
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.kitchens enable row level security;
alter table public.dishes enable row level security;
alter table public.orders enable row level security;

-- Public catalog read policies
create policy "Public can read serviceable zones" on public.serviceable_zones for select using (true);
create policy "Anyone can join waitlist" on public.zone_waitlist for insert with check (true);
create policy "Public can read kitchens" on public.kitchens for select using (true);
create policy "Public can read dishes" on public.dishes for select using (true);

-- Authenticated user policies
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users create own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Users rate own orders" on public.orders for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Enable Realtime on orders table
alter publication supabase_realtime add table public.orders;

-- Seed Serviceable Zones
insert into public.serviceable_zones (name, area_name, city, latitude, longitude, radius_km)
values
  ('Indiranagar Hub', 'Indiranagar · 100 Feet Road', 'Bengaluru', 12.9784, 77.6408, 6.0),
  ('Koramangala Hub', 'Koramangala · 80 Feet Road', 'Bengaluru', 12.9352, 77.6245, 5.5),
  ('HSR Layout Hub', 'HSR Layout · Sector 2', 'Bengaluru', 12.9116, 77.6389, 5.0)
on conflict do nothing;

-- Seed Kitchens
insert into public.kitchens (id, name, tagline, cuisines, area, address, distance_km, delivery_mins, rating, review_count, is_pure_veg, is_late_night, fssai_license, hygiene_grade, open_hours, avg_savings_per_order, image_key, menu_sections, map_x_pct, map_y_pct, highlights)
values
  ('k-udupi', 'Udupi Pantry', 'Filter coffee, crisp dosas, honest breakfast prices.', array['South Indian', 'Tiffin', 'Pure Veg'], '12th Main, Indiranagar', '418, 12th Main Road, HAL 2nd Stage, Indiranagar', 0.8, 18, 4.8, 1420, true, false, '11223334001821', 'Grade A+', '7:00 AM - 10:30 PM', 112, 'masala_dosa', array['Bestsellers', 'Under ₹99', 'Dosas & Idlis', 'Chai & Sides'], 36, 40, array['Zero packaging fee', 'Pure Veg kitchen', 'Fresh batter ground daily']),
  ('k-deccan', 'Deccan Dum House', 'Slow-cooked handi biryanis priced like the dining room.', array['Biryani', 'Hyderabadi', 'Bowls'], '100 Feet Road, Indiranagar', '72, 100 Feet Road, Indiranagar', 1.2, 24, 4.7, 2180, false, true, '11223334002904', 'Grade A+', '11:30 AM - 2:30 AM', 148, 'dum_biryani', array['Bestsellers', 'Single Bowls', 'Family Handis', 'Late Night'], 64, 34, array['Menu parity pricing', 'Open till 2:30 AM', 'Sealed brass-pot dum']),
  ('k-roll', 'Kati Street Kitchen', 'Flaky paratha rolls charred to order till 3 AM.', array['Rolls', 'North Indian', 'Late Night'], 'CMH Road, Indiranagar', '19, CMH Road, Near Metro Station', 1.1, 20, 4.6, 980, false, true, '11223334004410', 'Grade A', '12:00 PM - 3:00 AM', 118, 'paneer_roll', array['Bestsellers', 'Under ₹99', 'Charred Rolls', 'Split Combos'], 52, 58, array['Open till 3:00 AM', 'No surge markup', 'Zero plastic wrap']),
  ('k-homely', 'Homely Dal Co.', 'Simple ghar-ka-khana thalis and rajma bowls.', array['North Indian', 'Thali', 'Pure Veg'], 'Domlur Layout', '8, 3rd Cross, Domlur Service Lane', 1.6, 22, 4.7, 760, true, false, '11223334005592', 'Grade A+', '11:00 AM - 10:00 PM', 135, 'dal_thali', array['Bestsellers', 'Full Thalis', 'Rice Bowls', 'Under ₹50'], 24, 62, array['Pure Veg kitchen', 'Whole wheat phulkas', 'Low-oil cooking']),
  ('k-pindi', 'Pindi Chole Express', 'Puffy bhature and slow-simmered Amritsari chole.', array['Punjabi', 'Street Food', 'Pure Veg'], 'Defence Colony', '304, 6th Cross, Defence Colony, Indiranagar', 1.8, 25, 4.8, 1650, true, false, '11223334006118', 'Grade A+', '8:30 AM - 11:00 PM', 124, 'chole_bhature', array['Bestsellers', 'Combos', 'Under ₹50', 'Extras'], 75, 55, array['Pure Veg kitchen', 'Fried fresh per order', 'Zero platform surcharge'])
on conflict (id) do nothing;

-- Seed Dishes
insert into public.dishes (id, kitchen_id, kitchen_name, name, short_description, category, menu_section, price, elsewhere_price, is_veg, is_bestseller, is_late_night, is_combo, prep_mins, rating, image_key, sticker_label, tags)
values
  ('d-dosa', 'k-udupi', 'Udupi Pantry', 'Ghee Masala Dosa', 'Crisp golden roast with spiced potato palya, sambar and chutney.', 'South Indian', 'Bestsellers', 79, 185, true, true, false, false, 12, 4.9, 'masala_dosa', 'UNDER ₹99', array['breakfast', 'pure veg', 'crispy', 'under 99']),
  ('d-idli', 'k-udupi', 'Udupi Pantry', 'Idli Vada Plate', 'Two cloud-soft idlis and one crunchy medu vada with hot sambar.', 'South Indian', 'Under ₹99', 49, 120, true, true, false, true, 10, 4.8, 'idli_vada', 'UNDER ₹50', array['breakfast', 'pure veg', 'under 50']),
  ('d-mini-idli', 'k-udupi', 'Udupi Pantry', 'Sambar Idli Cup', 'Single steaming idli soaked in peppery drumstick sambar.', 'South Indian', 'Under ₹99', 29, 75, true, false, false, false, 8, 4.7, 'idli_vada', 'UNDER ₹30', array['snack', 'pure veg', 'under 30']),
  ('d-biryani-half', 'k-deccan', 'Deccan Dum House', 'Hyderabadi Chicken Dum Biryani', 'Aged basmati layered with marinated chicken, saffron and crispy onions.', 'Biryani', 'Bestsellers', 149, 294, false, true, true, false, 18, 4.8, 'dum_biryani', 'NO MARKUP', array['biryani', 'late night', 'bestseller']),
  ('d-biryani-bowl', 'k-deccan', 'Deccan Dum House', 'Mini Chicken Biryani Bowl', 'Solo dinner bowl with mirchi ka salan and cool cucumber raita.', 'Biryani', 'Single Bowls', 95, 199, false, true, true, false, 15, 4.7, 'hero_biryani', 'UNDER ₹99', array['biryani', 'under 99', 'late night']),
  ('d-veg-roll', 'k-roll', 'Kati Street Kitchen', 'Charred Paneer Tikka Roll', 'Smoky paneer cubes, pickled onions and mint chutney in flaky lachha.', 'Rolls', 'Bestsellers', 89, 210, true, true, true, false, 14, 4.8, 'paneer_roll', 'UNDER ₹99', array['roll', 'pure veg', 'late night', 'under 99']),
  ('d-late-roll', 'k-roll', 'Kati Street Kitchen', 'Midnight Double Paneer Roll', 'Extra-stuffed late night kati roll with green chili garlic crema.', 'Rolls', 'Late Night', 119, 265, true, true, true, true, 16, 4.8, 'hero_late_night_roll', '2 AM FAVORITE', array['roll', 'late night', 'pure veg']),
  ('d-rajma', 'k-homely', 'Homely Dal Co.', 'Punjabi Rajma Chawal', 'Slow-simmered red kidney bean curry over steamed jeera rice.', 'Bowls', 'Rice Bowls', 85, 195, true, true, false, false, 15, 4.7, 'rajma_chawal', 'UNDER ₹99', array['comfort', 'pure veg', 'under 99']),
  ('d-thali', 'k-homely', 'Homely Dal Co.', 'Homely Dal Tadka Thali', 'Dal tadka, aloo matar sabzi, 2 ghee phulkas and steamed rice.', 'Thali', 'Full Thalis', 99, 240, true, true, false, true, 18, 4.8, 'dal_thali', 'UNDER ₹99', array['thali', 'pure veg', 'under 99']),
  ('d-chole', 'k-pindi', 'Pindi Chole Express', 'Amritsari Chole Bhature', 'Two puffed bhaturas paired with tangy dark-spiced pindi chole.', 'North Indian', 'Bestsellers', 95, 220, true, true, false, true, 16, 4.9, 'chole_bhature', 'UNDER ₹99', array['punjabi', 'pure veg', 'under 99']),
  ('d-chole-cup', 'k-pindi', 'Pindi Chole Express', 'Mini Chole & Kulcha', 'Quarter bowl of Amritsari chole with one warm buttered kulcha.', 'Combos', 'Under ₹50', 28, 79, true, false, false, true, 10, 4.6, 'chole_bhature', 'UNDER ₹30', array['under 30', 'combo', 'pure veg']),
  ('d-dal-cup', 'k-homely', 'Homely Dal Co.', 'Warm Dal Fry Cup', 'Comfort cup of tempered yellow dal with coriander and lemon.', 'Sides', 'Under ₹50', 25, 65, true, false, false, false, 8, 4.7, 'dal_thali', 'UNDER ₹30', array['under 30', 'pure veg'])
on conflict (id) do nothing;
