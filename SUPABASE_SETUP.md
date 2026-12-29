# Breeze. — Supabase Setup (3 Steps to Go Live)

The app runs out-of-the-box with empty `.env` keys using full local mock data and `AsyncStorage` persistence. Whenever you are ready to connect a live Supabase backend, follow these 3 steps:

## 1. Create a Supabase project & run the schema
1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**.
3. Paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.

This creates all tables (`serviceable_zones`, `zone_waitlist`, `profiles`, `addresses`, `kitchens`, `dishes`, `orders`), applies Row Level Security policies, enables Realtime on `orders`, and seeds kitchens & honest-priced dishes.

## 2. Add your API keys to `.env`
In **Project Settings → API**, copy your **Project URL** and **anon public key** into `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

Restart Expo (`npx expo start -c`). `src/lib/supabase.ts` detects valid keys automatically via `isSupabaseConfigured` and switches all services (`authService`, `locationService`, `kitchenService`, `orderService`, `addressService`) from mock fallback to Supabase.

## 3. Enable Phone OTP (optional for checkout auth)
In **Authentication → Providers → Phone**, connect your SMS provider (Twilio, MessageBird, etc.) to deliver live 4/6-digit OTPs at checkout (Screens `29`–`30`). Without an SMS provider configured, mock OTP verification accepts any 4-digit code (e.g., `1234`).
