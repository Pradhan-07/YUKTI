# Yukti IAS — Supabase Backend

Complete PostgreSQL schema, Row Level Security (RLS) policies, transactional RPCs, catalog seed data, Storage buckets, and Deno Edge Functions for **Yukti IAS**.

## Structure

- [`config.toml`](./config.toml) — Project configuration, Auth redirect URLs, Google provider, and Edge Function settings.
- [`migrations/202612190001_initial_schema.sql`](./migrations/202612190001_initial_schema.sql) — Normalized Postgres tables (`profiles`, `educators`, `batches`, `batch_reviews`, `mentors`, `coupons`, `checkout_addons`, `cms_settings`, `orders`, `enrollments`, `wishlists`, `booked_sessions`, `counsellor_requests`, `lecture_progress`, `lecture_notes`, `doubts`, `doubt_upvotes`, `test_attempts`, `answer_submissions`, `planner_tasks`, `current_affairs_bookmarks`, `educator_applications`, `content_library`, `payouts`, `support_tickets`, `notifications`, `audit_logs`) and Storage buckets (`public-assets`, `study-materials`, `student-submissions`).
- [`migrations/202612190002_rls_and_rpcs.sql`](./migrations/202612190002_rls_and_rpcs.sql) — Strict RLS policies, `handle_new_user` auth trigger, non-admin privilege-escalation guard, `create_checkout_order` (server-side price/coupon/GST validation), `toggle_doubt_upvote`, and `admin_moderate_batch`.
- [`seed.sql`](./seed.sql) — Auto-generated seed data from `src/data/*.json` via `node scripts/generate-supabase-seed.mjs`.
- [`functions/checkout/index.ts`](./functions/checkout/index.ts) — Authenticated checkout Edge Function (supports Razorpay HMAC-SHA256 verification or `ALLOW_DEMO_CHECKOUT=true`).
- [`functions/admin-actions/index.ts`](./functions/admin-actions/index.ts) — Admin-only Edge Function for batch/mentor moderation, educator KYC review, refunds, ticket resolution, payouts, CMS updates, and broadcast notifications.
- [`functions/google-auth-bridge/index.ts`](./functions/google-auth-bridge/index.ts) — Verifies a Google Identity Services `access_token` against Google and mints a Supabase Auth session for the verified user.

## Deploying to Your Supabase Project

1. **Install & link Supabase CLI** (from `YUKTI/`):
   ```bash
   brew install supabase/tap/supabase
   supabase login
   supabase link --project-ref <YOUR_PROJECT_REF>
   ```

2. **Push schema migrations & seed catalog data**:
   ```bash
   supabase db push
   psql "$SUPABASE_DB_URL" -f supabase/seed.sql
   ```
   *(Or paste `migrations/202612190001_initial_schema.sql`, `migrations/202612190002_rls_and_rpcs.sql`, and `seed.sql` into the Supabase Dashboard SQL Editor in that order.)*

3. **Set Edge Function secrets**:
   ```bash
   supabase secrets set GOOGLE_CLIENT_ID="<YOUR_GOOGLE_CLIENT_ID>"
   # For demo/prototype checkout before connecting Razorpay:
   supabase secrets set ALLOW_DEMO_CHECKOUT="true"
   # For live Razorpay verification (optional, disables demo bypass):
   # supabase secrets set RAZORPAY_KEY_SECRET="<your-razorpay-secret>"
   ```

4. **Deploy Edge Functions**:
   ```bash
   supabase functions deploy checkout
   supabase functions deploy admin-actions
   supabase functions deploy google-auth-bridge
   ```

5. **Promote your Admin user** (run once in Supabase SQL Editor after signing in):
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-email@gmail.com';
   ```

6. **Configure frontend & Vercel env vars**:
   Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable key) to `YUKTI/.env` and Vercel Environment Variables.
