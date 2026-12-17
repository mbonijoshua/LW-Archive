# Supabase local setup

This project uses hosted Supabase by default. Add `?supabase=local` to a page URL
to use the local CLI stack described below.

## Hosted email authentication

For first-time account creation to grant immediate access, open the hosted
Supabase dashboard and disable **Authentication > Providers > Email >
Confirm email**.

The password-recovery flow sends a 6-digit passkey. In the hosted dashboard,
open **Authentication > Email Templates > Reset Password** and make sure the
template includes the `{{ .Token }}` variable.

## Start the local stack

From the repository root:

```powershell
npm.cmd install
docker pull public.ecr.aws/supabase/postgrest:v12.2.12
docker tag public.ecr.aws/supabase/postgrest:v12.2.12 public.ecr.aws/supabase/postgrest:v17.1
npx.cmd supabase start --exclude storage-api,logflare,vector
```

The first start downloads the local Supabase images. The CLI applies migrations from `supabase/migrations/` when it starts. This project excludes Storage and Analytics because it only uses the database and API.

The PostgREST tag commands work around a current Supabase CLI image-tag issue on Windows. They only need to be run once per Docker Desktop installation.

## Inspect the stack

```powershell
npx.cmd supabase status
npx.cmd supabase status --output json
```

The local services are:

- Studio: `http://127.0.0.1:54323`
- API: `http://127.0.0.1:54321`
- Database: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`

Copy the **publishable** key printed by `supabase status` into `stitch/assets/js/supabase-config.js` for local development. Never copy a secret or service-role key into frontend code.

## Reset and apply migrations

```powershell
npx.cmd supabase db reset
```

This recreates the local database and reapplies migrations.

## Stop the stack

```powershell
npx.cmd supabase stop
```
