# SmartGrowthHub1 LMS

React + Supabase LMS starter branded SmartGrowthHub1, prepared for Netlify.

## Setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. Copy the Project URL and anon/public key into a local `.env` file based on `.env.example`.
4. Run `npm install` then `npm run dev`.
5. Deploy this project to Netlify with build command `npm run build` and publish directory `dist`. Add the two VITE_ environment variables in Netlify and redeploy.
6. Register your own account, then promote it to admin in Supabase SQL Editor:
   `update public.profiles set role='admin' where email='YOUR_EMAIL';`
7. Sign out/in, then open `/admin`.

## Included
Student homepage, course catalog, course details, signup/login, student dashboard, learning page, admin dashboard, course CRUD, module/lesson creation, manual purchase requests, payment approval, student listing, manual enrollment/access revocation, progress completion, and Supabase RLS schema.

## Important production notes
- Netlify hosts the frontend; Supabase provides database and authentication.
- The app does not claim payment integration is already active. Purchase requests are pending until you manually verify payment in Admin > Payments. Add Razorpay/other gateway later through server-side Netlify Functions and verified webhooks.
- Add video embed URLs from a secure video host. Netlify is not video storage. Large/private videos should use a dedicated provider such as Bunny Stream or Cloudflare Stream with signed playback.
- The SQL creates a private 50 MB file bucket for smaller course resources; video hosting is separate.
- Configure email SMTP, domain, policies, backups, and thoroughly test RLS/payment/video security before selling courses.

Brand footer: SmartGrowthHub1 / Learn • Grow • Earn / © 2026 All Rights Reserved.
