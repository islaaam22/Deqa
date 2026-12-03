# Deployment guide — Deqa & Etqan Store

The site is a static single-page app (Vite build) that talks to Supabase. Hosting is free-tier friendly.

## 1. Environment variables (hosting dashboard)
| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://tlwsvehfvqxnghksgyua.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | your publishable key (Supabase → Project Settings → API) |

Never add the service-role key or any payment secret here. Those exist only inside Supabase (Edge Functions).

## 2. Build and host (pick one)
- **Vercel / Netlify / Cloudflare Pages:** import the project, build command `npm run build`, output folder `dist`.
  SPA routing is already handled by `vercel.json` (Vercel) and `public/_redirects` (Netlify, Cloudflare Pages).

## 3. Supabase settings required after you have the live address
Supabase dashboard → **Authentication → URL Configuration**
- **Site URL:** `https://YOUR-DOMAIN`
- **Redirect URLs:** add `https://YOUR-DOMAIN/**` (and `http://localhost:5173/**` for local work)
Without this, confirmation and password-reset emails link to the wrong place.

## 4. Email sending (important before launch)
Supabase's built-in email sender is limited to a few emails per hour and is meant for testing.
Before real customers register, configure your own SMTP provider:
Authentication → **SMTP Settings** (for example Resend, Brevo, SendGrid, or your domain's mail server).

## 5. First administrator
Register on the site, confirm the email, then run in the Supabase SQL Editor:
```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'YOUR-ADMIN-EMAIL'
on conflict (user_id, role) do nothing;
```

## 6. Content to enter in the admin before announcing the store
Brands, products with images and stock, delivery areas and fees, enabled payment methods (cash on delivery / bank transfer instructions), installation and warranty wording, branch map links and hours, banners, "Why choose us" descriptions, return policy.

## 7. Not live until configured
- Online card/wallet payments (Mada, Visa, Mastercard, Apple Pay, STC Pay): need a payment gateway account and a gateway integration. Keep **Online payments enabled** switched OFF in Store Settings until then.
- Order emails: need an email provider key.
- Refunds: need a payment provider.

## 8. Custom domain
Add the domain in the hosting dashboard and follow its DNS instructions, then update the Supabase URLs in step 3.
