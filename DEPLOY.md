# Deployment guide

Deployment is not performed by this repository change. Keep
`DB_SYNCHRONIZE=false`; apply required SQL scripts manually in Supabase before
starting a backend version that expects their schema.

## Database (Supabase)

1. Use the existing Supabase project.
2. Ensure the base StreetCare schema and required migrations are present.
   The numbered scripts currently in the repository are documented in
   [backend/scripts/README.md](./backend/scripts/README.md).
3. Use the Supabase **session pooler** connection URI for Render's
   `DATABASE_URL`; do not commit it or put it in Vercel.

## Backend (Render)

1. Create a **Web Service** from this repository.
2. Set **Root Directory** to `backend`, **Region** to Frankfurt, and **Plan**
   to Free.
3. Set the build command to `npm ci && npm run build`, the start command to
   `npm run start:prod`, and the health check path to `/health`.
4. Configure these environment variables in Render:
   - `NODE_ENV=production`
   - `DATABASE_URL` — Supabase session-pooler URI.
   - `JWT_SECRET` — a private random secret of at least 32 characters.
   - `JWT_EXPIRES_IN` — JWT lifetime.
   - `SUPABASE_URL` — Supabase project URL.
   - `SUPABASE_SERVICE_KEY` — Supabase service/secret key; backend only.
   - `SUPABASE_BUCKET` — existing Storage bucket name.
   - `FRONTEND_URL` — exact Vercel origin(s), comma-separated if needed.
   - `DB_SYNCHRONIZE=false`.
5. Render supplies `PORT`; the server binds to `0.0.0.0`. Do not add a
   hard-coded production port.
6. Confirm the Render health check succeeds before connecting the frontend.

## Frontend (Vercel)

1. Import the same repository into Vercel and set **Root Directory** to
   `frontend`. Use the Next.js framework preset and `npm run build`.
2. Add these environment variables for the required Vercel environments
   (Production and Preview as appropriate):
   - `NEXT_PUBLIC_API_URL` — the deployed Render service origin, with no
     endpoint path.
   - `NEXT_PUBLIC_SUPABASE_URL` — the public Supabase project URL, used to
     allow public Storage images.
3. Redeploy after changing environment variables; `NEXT_PUBLIC_*` values are
   embedded into the frontend build.
4. Add each deployed Vercel origin to Render's `FRONTEND_URL` value. Origins
   must match exactly, including scheme and any preview hostname.
5. Never put `SUPABASE_SERVICE_KEY`, `DATABASE_URL`, or `JWT_SECRET` in Vercel.

## Local environment files

Copy `backend/.env.example` to `backend/.env` and
`frontend/.env.example` to `frontend/.env.local`, then fill in local values.
These files are ignored by Git.
