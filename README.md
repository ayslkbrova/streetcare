# StreetCare - Animal Support Platform

A full-stack application for reporting and supporting injured, lost, and abandoned animals in your community.

## Project Structure

```
streetcare/
├── frontend/          # Next.js 16 React 19 frontend
├── backend/           # NestJS backend with TypeORM
└── README.md
```

## Tech Stack

### Frontend
- **Next.js 16** - React 19 framework
- **TypeScript** - Type safety
- **shadcn/ui** - UI components
- **Tailwind CSS** - Styling
- **Fetch API** - HTTP requests

### Backend
- **NestJS** - Node.js framework
- **TypeORM** - Object-Relational Mapping
- **PostgreSQL** - Database
- **Supabase** - Database hosting
- **bcrypt** - Password hashing

## Setup Instructions

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- PostgreSQL database (or Supabase)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pnpm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```
DATABASE_URL=postgresql://user:password@localhost:5432/streetcare
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-key
PORT=3001
FRONTEND_URL=http://localhost:3000
```

5. Start the backend:
```bash
pnpm dev
```

Backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
pnpm install
```

3. Create `.env.local` file (copy from `.env.example`):
```bash
cp .env.example .env.local
```

4. Update `.env.local` if needed:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

5. Start the frontend:
```bash
pnpm dev
```

Frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user profile
- `PUT /users/:id` - Update user profile
- `DELETE /users/:id` - Delete account

### Posts (Donations/Help Requests)
- `POST /posts` - Create post
- `GET /posts` - Get all posts
- `GET /posts/:id` - Get post details
- `GET /posts/user/:userId` - Get user's posts
- `PUT /posts/:id` - Update post
- `DELETE /posts/:id` - Delete post

### Injured Animals
- `POST /animals/injured` - Report injured animal
- `GET /animals/injured` - Get all injured animals
- `GET /animals/injured/:id` - Get details
- `PUT /animals/injured/:id` - Update report
- `DELETE /animals/injured/:id` - Delete report

### Lost/Found Animals
- `POST /animals/lost-found` - Report lost/found animal
- `GET /animals/lost-found` - Get all reports
- `GET /animals/lost-found/:id` - Get details
- `PUT /animals/lost-found/:id` - Update report
- `DELETE /animals/lost-found/:id` - Delete report

### Shelters
- `POST /shelters` - Create shelter
- `GET /shelters` - Get all shelters
- `GET /shelters/:id` - Get shelter details
- `GET /shelters/user/:userId` - Get user's shelters
- `PUT /shelters/:id` - Update shelter
- `DELETE /shelters/:id` - Delete shelter

### Categories
- `GET /categories` - Get all categories
- `GET /categories/animals` - Get animal categories
- `GET /categories/posts` - Get post categories

## Features Implemented

### Backend
- ✅ Authentication (Login/Register/Logout)
- ✅ User management
- ✅ Post CRUD operations
- ✅ Injured animal reporting
- ✅ Lost/Found animal reporting
- ✅ Shelter management
- ✅ Categories
- ✅ CORS enabled
- ✅ Error handling

### Frontend
- ✅ API Client with token management
- ✅ Login page with API integration
- ✅ Registration page with API integration
- ✅ Dashboard with post listings
- ✅ Home page
- ✅ Environment variable configuration

## Development Workflow

1. Make changes to backend/frontend
2. Changes auto-reload with `pnpm dev`
3. Test API calls in browser console or tools like Postman/Thunder Client
4. Check logs in terminal for debugging

## Authentication Flow

1. User fills login form
2. Frontend calls `POST /auth/login`
3. Backend validates credentials
4. Backend returns JWT token
5. Frontend stores token in localStorage
6. All subsequent requests include `Authorization: Bearer {token}`
7. API client automatically adds token to headers

## Error Handling

- Backend returns consistent error responses
- Frontend catches and displays user-friendly error messages
- Check browser console for detailed logs with `[v0]` prefix

## Next Steps

1. Connect more pages to API (profile, create post, view shelters, etc.)
2. Implement image uploads for posts/animals
3. Add geolocation features for map view
4. Add real-time notifications
5. Deploy to production

## Troubleshooting

### Backend won't start
- Check DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check port 3001 is available

### Frontend can't connect to backend
- Verify NEXT_PUBLIC_API_URL is correct
- Check CORS is enabled in backend
- Check network tab in browser DevTools

### Login fails
- Check backend logs for authentication errors
- Verify user exists in database
- Check password is correct

## License

MIT
