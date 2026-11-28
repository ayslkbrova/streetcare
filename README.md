# StreetCare — Animal Support Platform

A full-stack app for reporting injured, lost and found street animals, finding shelters, and connecting volunteers.

```
streetcare/
├── frontend/   # Next.js 16 + React 19 + Tailwind 4 + shadcn/ui
├── backend/    # NestJS 11 + TypeORM + PostgreSQL (Supabase)
└── README.md
```

## Setup

### 1. Backend

```bash
cd backend
pnpm install
cp .env.example .env      # then fill in the values (see comments inside)
pnpm dev                  # http://localhost:3001
```

Values for `.env` come from the Supabase dashboard:

| Variable | Where to find it |
|---|---|
| `DATABASE_URL` | **Connect → Direct → Session pooler → URI** (replace `[YOUR-PASSWORD]`) |
| `SUPABASE_URL` | Project home page / **Settings → API Keys** |
| `SUPABASE_SERVICE_ROLE_KEY` | **Settings → API Keys → Secret key** (backend only!) |
| `JWT_SECRET` | Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |

In development, TypeORM creates the tables automatically on first start (`synchronize`).
In production (`NODE_ENV=production`) this is turned off.
The backend sets `process.env.TZ = 'UTC'` before loading the application so database
timestamps are parsed consistently. For existing databases, stop the backend, run
`backend/scripts/timestamps-to-timestamptz.sql` in the Supabase SQL editor, then start
the backend again. Do not start it during the migration; the entity date columns are
`timestamptz` and should already match the converted schema when synchronization runs.

### 2. Frontend

```bash
cd frontend
pnpm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:3001
pnpm dev                     # http://localhost:3000
```

## Authentication

1. `POST /auth/register` or `POST /auth/login` returns a signed **JWT** (valid 7 days).
2. The frontend stores it and sends `Authorization: Bearer <token>` with every request.
3. Protected routes use `JwtAuthGuard`; the controller reads the user with `@CurrentUser()`.
4. The user id is **always taken from the token**, never from the request body — so nobody can edit or delete someone else's data (`403 Forbidden`).
5. Every request body is validated by DTOs (`class-validator`); unknown fields are rejected with `400`.

## API

🔒 = requires `Authorization: Bearer <token>`

### Auth
- `POST /auth/register` — `{ email, password, confirmPassword, firstName?, lastName? }`
- `POST /auth/login` — `{ email, password }`
- `POST /auth/logout`

### Users
- 🔒 `GET /users/me` · 🔒 `PUT /users/me` · 🔒 `DELETE /users/me`
- `GET /users/:id` — public profile (no email/phone)

### Posts (help requests)
- `GET /posts` · `GET /posts/:id` · `GET /posts/user/:userId`
- 🔒 `GET /posts/me` · 🔒 `POST /posts` · 🔒 `PUT /posts/:id` · 🔒 `DELETE /posts/:id`

### Injured animals
- `GET /animals/injured` · `GET /animals/injured/:id`
- 🔒 `GET /animals/injured/me` · 🔒 `POST /animals/injured` · 🔒 `PUT /animals/injured/:id` · 🔒 `DELETE /animals/injured/:id`

### Lost & found
- `GET /animals/lost-found` · `GET /animals/lost-found/:id`
- 🔒 `GET /animals/lost-found/me` · 🔒 `POST /animals/lost-found` · 🔒 `PUT /animals/lost-found/:id` · 🔒 `DELETE /animals/lost-found/:id`

### Shelters
- `GET /shelters` · `GET /shelters/:id` · `GET /shelters/user/:userId`
- 🔒 `GET /shelters/me` · 🔒 `POST /shelters` (always created as `pending`) · 🔒 `PUT /shelters/:id` · 🔒 `DELETE /shelters/:id`

### Image uploads (Supabase Storage)
- 🔒 `POST /uploads/signed-url` — `{ fileName, contentType }` → `{ signedUrl, publicUrl, path }`

Flow: the frontend calls `uploadImage(file)` from `lib/api/uploads.ts`, which gets a signed URL,
uploads the file directly to the `animal-images` bucket, and returns `publicUrl`.
Send that URL as `imageUrl` when creating a post or report. Max 5 MB, JPEG/PNG/WEBP.

### Categories
- `GET /categories` · `GET /categories/animals` · `GET /categories/posts`

## Roadmap

- [ ] Connect dashboard pages (injured, lost & found, map, my posts, settings) to the API — they still show sample data
- [ ] Location: latitude/longitude + PostGIS, `GET /animals/nearby?lat&lng&radius=200`
- [ ] Notifications
- [ ] Admin role (approve shelters)
- [ ] Donations
- [ ] Migrations instead of `synchronize` before going to production

## License

MIT
