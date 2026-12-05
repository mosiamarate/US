# PROJECT: US

A private romantic invitation featuring two electrical-themed mini-games, a nickname greeting, server-side response storage, and one-time OTP unlocking.

## Local setup

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The response and unlock flows require Supabase.

## Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/migrations/202612050001_relationship_responses.sql`. If you already ran an earlier version, run the updated migration again to add the recipient nickname and update the unlock function.
3. Create a strong random OTP pepper. It must be at least 32 characters. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. In Project Settings → API Keys, copy the project URL and a **secret/service-role key**, not the publishable key.
5. Copy `.env.example` to `.env.local` and set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OTP_PEPPER`, and `APP_BASE_URL`.
6. Replace every blank or sample value with real values. `YOUR-RANDOM-PEPPER` is only an example and will be rejected.

Never expose the service role key or pepper through `NEXT_PUBLIC_*` variables. Row Level Security blocks browser access to the private table.

## Database migration options

Use the Supabase SQL Editor, or with the Supabase CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

OTP hashes are HMAC-SHA256 values stored with the pepper. Codes expire after 24 hours and are atomically consumed through `redeem_response`.

## Rate limiting and retention

Unlock attempts are recorded in `unlock_attempts`. The database permits at most 10 attempts per IP in a 15-minute window. Old attempt rows are cleaned while checking limits.

Remove expired or redeemed records periodically with:

```sql
select public.delete_expired_responses(interval '30 days');
```

Configure a Supabase scheduled function or Vercel Cron to run this daily in production.

## Test and build

```bash
npm run test
npm run lint
npm run build
```

## Deploy to Vercel

1. Push the repository to GitHub and import it in Vercel.
2. Open **Vercel → your project → Settings → Environment Variables**.
3. Add the following variables for the **Production** environment:
   - `SUPABASE_URL` — the Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY` — the secret/service-role key, never the publishable key.
   - `OTP_PEPPER` — a newly generated random value of at least 32 characters.
   - `APP_BASE_URL` — the production URL, such as `https://your-project.vercel.app`.
4. Do not prefix these names with `NEXT_PUBLIC_`. Do not reuse the example or commit `.env.local`.
5. Save the variables, then **redeploy** the production deployment. Vercel only applies environment changes to new deployments.

The API validates these variables before accepting submissions. Missing variables, placeholder secrets, or a publishable key cause a safe configuration error; the exact missing variable is logged server-side in Vercel.
