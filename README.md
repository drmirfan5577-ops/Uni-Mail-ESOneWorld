# UniMail by ESOneWorld

Multi-domain SaaS email & voice studio built with React, Vite, Tailwind CSS, Supabase, and Resend.

## Quick Deploy (Netlify)
1. Connect this GitHub repository to Netlify.
2. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy automatically (`npm run build` -> `dist`).

## Supabase Setup
1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Set `RESEND_API_KEY` in Supabase Edge Function secrets and deploy `supabase/functions/send-email`.
