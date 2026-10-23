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
