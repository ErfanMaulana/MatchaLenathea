# Matcha Lenathea

A responsive Matcha Lenathea storefront built with Next.js App Router, TypeScript, and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configure services

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the business WhatsApp number in international format using digits only, including the country calling code (for example, `62...`). The variable is optional; without it, WhatsApp opens with the order message ready to share.

Add the same variable in the Vercel project settings before deployment to route order and event enquiries to the business number.

## Set up the admin and order database

The admin workspace and pickup-order checkout use Supabase. Create a Supabase project, then add these public client settings to `.env.local` (copy `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

In the Supabase SQL Editor, run `supabase/migrations/20261209000000_admin_dashboard.sql`. This creates the menu, order, and admin-membership tables, grants least-privilege API access, enables row-level security, seeds the current menu, and adds a validated RPC used by checkout. When Supabase is configured, the storefront reads available items and prices from the database, and admin menu edits are reflected on the storefront. Customer orders are created as unpaid and use the “Pay at pickup” method; the RPC calculates the order total from current database prices and validated options.

When adding menu items, set the image path to a file under `public/menu` (for example `/menu/New Matcha.png`); upload the image to that folder as part of deployment.

In Supabase Authentication settings:

1. Enable email/password sign-in and disable public sign-ups.
2. Create the operator account from the Supabase dashboard.
3. Copy that Auth user's UUID and add it to the admin allowlist from the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('AUTH_USER_UUID');
   ```

Restart the local server after changing `.env.local`. Sign in at `/admin/login`. The allowlist check is enforced by the server, and database row-level security remains the authorization boundary for admin data. Use the same two public environment variables in the production deployment settings; never expose a service-role key in the browser or commit it to the repository.

If Supabase is not configured, the storefront remains viewable, but checkout cannot save an order and admin data cannot load.

## Brand assets and outlet details

Place the approved logo at `public/Matcha Lenathea-Logo.svg`. If it is not present, the navbar and footer use a built-in chasen-inspired wordmark fallback.

Outlet map links open location searches for Senopati and Kota Kasablanka. Current opening hours are linked through Google Maps so visitors can check the latest information.

## Validate and deploy

```bash
npm run lint
npm run build
npm start
```

Deploy the repository to Vercel with the default Next.js settings and configure the Supabase and WhatsApp environment variables there. No external image host is required.
