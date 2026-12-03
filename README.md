# ICTMS – Inter-College Tournament Management System

A web application for organising inter-college sports tournaments. Colleges register and get verified, teams and players are registered and approved, matches are scheduled and scored, and results and points tables are published on a public dashboard.

**Live site:** https://inter-college-tournament.vercel.app

---

## Features

- **Authentication:** register and log in with JWT tokens and bcrypt-hashed passwords
- **Role-based access:** each role sees and can do only what it needs
- **College management:** register a college, then an administrator verifies it
- **Tournament management:** create tournaments, set rules, approve team registrations
- **Teams and players:** create teams, add players, administrator verifies players
- **Match management:** create matches, assign teams, schedule, set venue, enter and correct scores, publish results
- **Reports:** match reports and tournament reports
- **Public dashboard:** published results, upcoming matches and points tables, no login needed

## User Roles

| Role | Main responsibilities |
|---|---|
| `tournament_administrator` | Verifies colleges, players and registrations; creates tournaments and matches; publishes results |
| `college_coordinator` | Registers the college; creates teams; adds players; registers teams for tournaments |
| `team_manager` | Manages teams and players; registers teams for tournaments |
| `referee` | Updates match status; enters scores and match reports |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, Axios |
| Backend | Node.js, Express 4 (REST API) |
| Database | PostgreSQL (hosted on Neon) |
| Authentication | JWT (`jsonwebtoken`) and `bcryptjs` |
| File uploads | `multer` (local disk, see Known Limitations) |
| Hosting | Vercel (frontend), Render (backend), Neon (database) |

## Project Structure

```
Inter_College_Tournament/
├── backend/
│   ├── db/
│   │   └── connection.js    # PostgreSQL pool, table creation, run/get/all helpers
│   ├── uploads/             # Uploaded files (not persistent on Render)
│   ├── server.js            # Express app and all API routes
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # LandingGate, ProtectedRoute, etc.
    │   ├── context/         # AuthContext
    │   ├── pages/           # Login, Dashboard, Tournament pages, etc.
    │   ├── services/
    │   │   └── api.js       # Axios instance and all API calls
    │   └── App.jsx
    ├── vercel.json          # Rewrites so page refresh works on Vercel
    └── package.json
```

## Getting Started (Local Setup)

### Prerequisites

- Node.js 18 or newer
- A PostgreSQL database (a free Neon project works well)

### 1. Clone the repository

```bash
git clone https://github.com/ChandrimaSaha04/Inter_College_Tournament.git
cd Inter_College_Tournament
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a file named `.env` inside `backend/`:

```env
PORT=5000
JWT_SECRET=your_long_random_secret
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
```

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
node server.js
```

You should see:

```
Connected to PostgreSQL, tables ready
ICTMS Backend running on port 5000
```

The tables are created automatically on first start.

### 3. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

For local development the frontend uses `/api` as its default API address. To point it at a different backend, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Environment Variables

### Backend (`backend/.env`, and Render's Environment tab)

| Variable | Description |
|---|---|
| `PORT` | Server port (Render sets this automatically) |
| `JWT_SECRET` | Secret used to sign login tokens. Required; the server will not start without it |
| `DATABASE_URL` | PostgreSQL connection string from Neon |

### Frontend (Vercel Environment Variables)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend address **including `/api`** and with no trailing slash, e.g. `https://inter-college-tournament.onrender.com/api` |

> Never commit `.env` files that contain secrets. Make sure `.env` is listed in `.gitignore`.

## Deployment

| Service | Platform | Notes |
|---|---|---|
| Frontend | Vercel | Set `VITE_API_BASE_URL`; `vercel.json` handles client-side routing |
| Backend | Render | Build command `npm install`, start command `npm start`. Add `JWT_SECRET` and `DATABASE_URL` in Environment |
| Database | Neon | Persistent PostgreSQL. Tables are created automatically by the backend |

The Render free tier sleeps after about 15 minutes of inactivity, so the first request can take up to a minute. The app shows a "Waking up the server" banner while the backend starts. The endpoint `GET /api/health` is used for this check.

## API Overview

All routes start with `/api`. Everything except the first four rows requires a `Bearer` token in the `Authorization` header.

| Area | Endpoints |
|---|---|
| Public | `GET /health`, `GET /public/dashboard`, `POST /auth/register`, `POST /auth/login` |
| Auth | `GET /auth/profile`, `PUT /auth/profile` |
| Colleges | `GET /colleges`, `POST /colleges/register`, `PUT /colleges/:id/verify` |
| Tournaments | `GET/POST /tournaments`, `GET/PUT /tournaments/:id`, `GET/POST /tournaments/:id/rules` |
| Registrations | `POST /tournaments/:id/register`, `GET /tournaments/:id/registrations`, `PUT /tournaments/registrations/:id/verify` |
| Teams | `GET/POST /teams`, `GET/PUT /teams/:id` |
| Players | `POST /players`, `GET /players/:teamId`, `PUT/DELETE /players/:id`, `PUT /players/:id/verify` |
| Matches | `GET/POST /matches`, `GET /matches/:id`, `PUT /matches/:id/teams`, `/status`, `/schedule`, `/venue`, `/publish`; `POST/PUT /matches/:id/score` |
| Reports | `POST/GET /matches/:id/report`, `POST/GET /tournaments/:id/report` |
| Results | `GET /tournaments/:id/results`, `GET /tournaments/:id/points-table` |
| Dashboard | `GET /dashboard/stats` |

## Known Limitations

- **Uploaded files** (profile photos, college authorization documents) are stored on the server's disk. On Render's free tier this disk is erased on restart. Moving uploads to cloud storage (for example Cloudinary) is planned.
- **Registration role selection:** the registration form currently lets users choose their own role. Restricting signup to non-admin roles is planned.
- **Cold starts:** the free Render backend can take 30 to 50 seconds to respond after being idle.

## Testing

Suggested manual test flow, one account per role:

1. Register and log in.
2. Coordinator registers a college; administrator verifies it.
3. Coordinator creates a team and adds a player; administrator verifies the player.
4. Administrator creates a tournament and sets its rules.
5. Coordinator registers the team; administrator approves the registration.
6. Administrator creates a match, assigns teams and schedules it.
7. Referee or administrator enters the score; administrator publishes the result.
8. Check the public dashboard and the points table.

