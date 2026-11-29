# Urban Fashion demo

A separate React/Vite + Tailwind clothing store demo with Supabase owner management and **Razorpay Test Mode** checkout. The storefront uses sample branding, prices and product images. Test payments do not move real money.

## Run the storefront locally

```powershell
cd D:\urban-fashion
npm install
npm run dev
```

Open the local URL shown by Vite. Without Supabase, the public pages use built-in sample products. Checkout needs the database, Pages Functions and Razorpay test credentials.

## Set up a separate Supabase project

Use a **new** Supabase project for Urban Fashion. Do not run this schema in the Royal Furniture database because the table names overlap.

1. In Supabase, open **SQL Editor**. Open `supabase/migrations/202611260001_initial_schema.sql` on your computer, copy its **SQL contents** into the editor, and run it. A file path or PowerShell command pasted into SQL Editor will fail.
2. In a new query, copy and run the contents of `supabase/seed.sql`.
3. In **Authentication > Users**, create the owner account. Use a strong password and verify the email as required by your Auth settings.
4. Run this SQL after replacing the email with the actual Auth user email:

```sql
insert into public.owner_profiles (user_id, display_name, is_owner)
select id, 'Owner', true from auth.users where email = 'OWNER_EMAIL_HERE'
on conflict (user_id) do update set is_owner = true;
```

5. Copy the **Project URL** and **publishable key** into `.env.local` (create the file from `.env.example` if needed):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

Do not put the service role key or Razorpay secret in a `VITE_` variable. The `VITE_` values are included in browser code.

For checkout, enable Supabase **Email** sign-up in Authentication. Set the Auth site URL to your Cloudflare Pages address and allow that address as an email confirmation redirect. Existing customers sign in at `/account/login`; new customers create an account on the same page. If email confirmation is enabled, they must follow the confirmation email before signing in. An account listed in `owner_profiles` uses this same sign-in page and opens the admin dashboard. The old `/admin/login` URL redirects to the shared page.

## Set up Razorpay Test Mode

1. Create or sign in to a Razorpay merchant account and switch the dashboard to **Test Mode**.
2. Generate **Test Mode** Key ID and Key Secret. The Key ID must begin with `rzp_test_`. This demo's server rejects live key IDs.
3. Create a Test Mode webhook subscribed to `payment.captured`. After Pages deployment, use `https://YOUR_PAGES_DOMAIN/api/razorpay/webhook` as the endpoint. Set a webhook secret and store it with the server settings below.
4. Use Razorpay's own test payment methods in the Checkout window. Never use real payment details for a demo.

For local full-stack preview, edit `.dev.vars` with the **server-side** values. If the file does not exist, copy `.dev.vars.example` first. Keep any test keys already in your `.dev.vars` file:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
RAZORPAY_TEST_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_TEST_KEY_SECRET=YOUR_TEST_KEY_SECRET
RAZORPAY_TEST_WEBHOOK_SECRET=YOUR_TEST_WEBHOOK_SECRET
```

Use the current Supabase server key beginning `sb_secret_` for `SUPABASE_SECRET_KEY`. If your project only has a legacy `service_role` key, the server also accepts it as `SUPABASE_SERVICE_ROLE_KEY`. The webhook secret is a separate value you choose when creating the Razorpay Test Mode webhook; it is needed for webhook delivery after deployment, not for the local checkout callback.

Then run:

```powershell
npm run preview:full
```

This builds the site and serves the Pages Functions locally. The first run downloads Wrangler through `npx` if needed. `npm run dev` alone serves only the frontend, so its checkout API is unavailable.

## Cloudflare Pages deployment

Connect this repository using the **Pages > Import an existing Git repository** flow. Use:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | repository root |

Under **Settings > Variables and secrets**, configure both Production and Preview as needed:

| Name | Type | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Text | Browser project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Text | Browser publishable key |
| `SUPABASE_URL` | Text | Server project URL |
| `SUPABASE_SECRET_KEY` | **Encrypted secret** | Server database access |
| `RAZORPAY_TEST_KEY_ID` | Text | Test Checkout key ID |
| `RAZORPAY_TEST_KEY_SECRET` | **Encrypted secret** | Test API and callback verification |
| `RAZORPAY_TEST_WEBHOOK_SECRET` | **Encrypted secret** | Test webhook verification |

Save the variables and deploy/redeploy. Use Git integration: Cloudflare Pages Functions in `functions/` are not deployed by the dashboard's static file upload flow. No `wrangler.jsonc` is included, so the Pages dashboard remains the source of build settings.

## How checkout works

The cart stores a selection in the browser, but checkout first requires a Supabase customer sign-in. The Pages Function validates the access token with Supabase Auth and uses the verified account email for the order. It ignores browser prices, asks a Supabase database function to check published products, available sizes/colours and current prices, then creates a pending order. It creates a Razorpay **test** order for that exact amount. The callback signature and Razorpay payment record are checked on the server before an order is marked paid. A signed `payment.captured` webhook also updates the order idempotently. The receipt page reads a limited order status using a random token. The success heading says **Payment completed** only for a verified paid order, alongside the Test Mode notice.

Owners can edit products/categories, upload images, and review test orders. Payment status cannot be edited from the browser. The RLS policies deny public access to order and customer records.

## Verify

```powershell
npm test
npm run build
```

Before adapting this demo for real sales, the owner must activate live payments and provide verified business details, delivery charges, tax, returns/refund policy, stock quantities, and fulfillment processes. This repository intentionally accepts **test keys only**.
