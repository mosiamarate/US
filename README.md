# PROJECT: US

A private romantic invitation featuring two electrical-themed mini-games, a nickname greeting, server-side response storage, and one-time OTP unlocking.

## Local setup

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The response and unlock flows require Supabase.

## Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/migrations/202612050001_relationship_responses.sql`. If you already ran an earlier version, run the updated migration again to add the recipient nickname and update the unlock function.
3. Create a strong random OTP pepper. It can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. In Project Settings, copy the project URL and service role key.
5. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OTP_PEPPER`, and `APP_BASE_URL` in `.env.local`.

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

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OTP_PEPPER`, and `APP_BASE_URL`.
4. Set `APP_BASE_URL` to the production Vercel URL.
5. Deploy.
