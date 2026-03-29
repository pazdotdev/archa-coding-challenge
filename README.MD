# Archa coding challenge

A full-stack application for managing Expense Categories and Expense Codes, with a Python (FastAPI) backend and a React (TypeScript) frontend.

```
.
├── backend/          # FastAPI app (Python, SQLModel, SQLite)
├── frontend/         # React app (TypeScript, Vite)
├── scripts/          # Helper scripts to run apps and tests
└── README.MD
```

## Getting started

### Prerequisites

- Python 3.12+ with a virtual environment
- Node.js 18+

### Backend

```bash
# Create and activate the virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend (http://localhost:8000)
./scripts/backend-start.sh

# Run backend tests
./scripts/backend-test.sh
```

Note: the scripts activate the virtual environment automatically, so you only need to activate it manually for the initial `pip install`.

### Frontend

```bash
# Install dependencies
cd frontend
npm install

# Start the frontend (http://localhost:5173)
./scripts/frontend-start.sh

# Run frontend tests
./scripts/frontend-test.sh
```

## Trade-offs due to time constraints

- **Database migrations** — The backend uses `SQLModel.metadata.create_all()` to initialise the schema on startup. This creates tables if they don't exist but will not apply changes to existing tables if models change. In production this would be replaced with **Alembic**.
- **No authentication or authorisation** — the API is completely open, which is fine for a local admin tool but obviously not production-ready.
- **Minimal styling** — the UI is functional but not polished. I focused on getting the interactions right rather than visual design.
- **Pessimistic updates** — the frontend refetches data from the server after every mutation. Optimistic updates would feel snappier but add complexity around rollback on failure.
- **SQLite** — good enough for a demo but wouldn't scale to concurrent writes in production.

## What I'd improve for production

- Replace SQLite with PostgreSQL or MySQL.
- Add database migrations with Alembic.
- Add authentication and role-based permissions (see below).
- Add pagination to the list endpoints.
- Add observability: metrics and logs.
- Set up CI/CD with linting, type-checking, and test runs on every push.
- Add end-to-end tests (e.g. Playwright) covering critical user flows.

## How I'd approach production concerns

### Authentication and permissions

I'd add JWT-based authentication via a middleware. Tokens could be issued by an external identity provider (e.g. Auth0 or an internal SSO) or by a login endpoint in the app itself that validates credentials and returns a signed JWT. 
Endpoints would be protected with role-based access — for example, read access for all authenticated users, write access limited to admins. 
FastAPI's dependency injection makes this straightforward to layer in without changing the route logic.

### Concurrency and conflicting updates

I'd add a `version` integer column to each model and use optimistic locking: the client sends the `version` it last read with the update,
and the server does `UPDATE ... WHERE id = X AND version = N`, incrementing the version on success. If another update got there first the `WHERE` matches
zero rows and the server returns a 409 Conflict. This prevents silent overwrites without requiring pessimistic locking.

### Scaling to thousands of categories or codes

- Add pagination (cursor-based or offset/limit) to the list endpoints.
- Add database indexes on frequently queried columns (`category_id`, `is_active`, `name`).
- On the frontend, add search/filtering so users aren't scrolling through thousands of items.

## Testing notes

Backend tests use an in-memory SQLite database configured with SQLAlchemy's `StaticPool`, which forces all connections to share the same in-memory database (without this, each connection gets a fresh empty database).

The `client` fixture is function-scoped (pytest's default), meaning a fresh database is created and torn down for each test. This guarantees tests are fully isolated and order-independent.

Frontend tests use Vitest with React Testing Library. The test suite covers both a component (`CategoryList`) and a hook (`useCategories`) with meaningful assertions — no snapshot tests.

## End-of-day summary (sample)

> **EOD update — Expense Admin Tool**
>
> Finished both the backend and frontend for the expense categories/codes admin tool.
>
> **What's done:**
> - Backend: all 6 CRUD endpoints, input validation, seed data, and tests (success + failure cases)
> - Frontend: category and code list/add/edit with active/inactive badges, loading and error states
> - Frontend tests for CategoryList component and useCategories hook
> - README with setup instructions and production notes
>
> **Nothing is blocked.** The app is fully functional end-to-end. If you run `backend-start.sh` and `frontend-start.sh` you can demo it locally.
>
> Happy to walk through any of it tomorrow — let me know if you have questions when you're online.