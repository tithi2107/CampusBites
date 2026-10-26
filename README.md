# Campus Food Ordering & Canteen Operations System

A college project that will let students pre-order food from the campus canteen and
pick it up with a digital token, while canteen staff manage the menu, orders, and
daily operations from a dashboard. This is early-stage: only the app skeleton exists
so far (health check API, DB connection, frontend shell). Features are being added
incrementally — see the project board / issues for current status.

## Technology Stack

- **Frontend:** React (Vite) · React Router DOM
- **Backend:** Python · FastAPI · PyMongo
- **Database:** MongoDB (local install or MongoDB Atlas)

## Prerequisites

- [Python 3.11+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/) and npm
- MongoDB — a local install, or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster

## Backend Setup (Windows)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Check it's running: `http://localhost:8000/api/health` should return `{"status": "ok"}`.

## Frontend Setup (Windows)

```bash
cd frontend
npm install
npm run dev
```

The app is now at `http://localhost:5173`.

## Auth API

All routes are prefixed with `/api`. Full interactive documentation is at
`http://localhost:8000/docs`.

| Method | Path | Auth required | Notes |
|---|---|---|---|
| POST | `/auth/register` | No | Always creates a `student` account. Staff accounts only come from the seed script. |
| POST | `/auth/login` | No | |
| GET | `/auth/me` | Yes (any role) | Returns the logged-in user's profile. |
| GET | `/auth/staff-ping` | Yes (staff only) | Temporary route used to prove the staff-only role guard works; will be removed once a real staff-only feature exists. |

**`POST /auth/register`** — body: `{ name, email, password, roll_number }` → `200` with
`TokenResponse` (see below), or `400` if the email is already registered, or `422` on
validation errors (e.g. password under 6 characters).

**`POST /auth/login`** — body: `{ email, password }` → `200` with `TokenResponse`, or
`401` on incorrect credentials.

**`TokenResponse`** shape: `{ access_token, token_type: "bearer", role, name }`. Send
the token back as `Authorization: Bearer <access_token>` on any authenticated request.

**`GET /auth/me`** → `200` with `UserPublic`: `{ id, name, email, role, roll_number }`,
or `401` if the token is missing/invalid/expired.

Staff-only routes (checked by the backend, not just hidden in the UI) return `401` if
there's no valid token at all, and `403` if the token belongs to a non-staff user.

## Branching and Commits

- Feature branches: `feature/<short-name>` (e.g. `feature/menu-management`), fixes:
  `fix/<short-name>`.
- Commit messages are honest and descriptive, e.g. `feat(menu): add staff menu form`,
  `fix(orders): reject cancellation after preparation`, `test(auth): cover duplicate
  email`, `docs: clarify Windows setup`.
- Keep commits small and tied to one real change; include tests and fixes when they
  happen. No filler commits, no fabricated authorship, no backdating.
- Open a PR for review before merging into the main branch; resolve conflicts with the
  original author rather than overwriting their work.
