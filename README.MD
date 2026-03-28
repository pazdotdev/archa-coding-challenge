# Archa coding challenge

A monorepo containing a Python (FastAPI) backend and a React (TypeScript) frontend for managing Expense Categories and Expense Codes.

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
# Activate the virtual environment
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend (http://localhost:8000)
./scripts/backend-start.sh

# Run backend tests
./scripts/backend-test.sh
```

### Frontend

```bash
# Install dependencies
cd frontend && npm install && cd ..

# Start the frontend (http://localhost:5173)
./scripts/frontend-start.sh

# Run frontend tests
./scripts/frontend-test.sh
```

## Trade-offs & Production Notes

### Database migrations

The backend uses `SQLModel.metadata.create_all()` to initialise the schema on startup. This creates tables if they don't exist but will not apply changes to existing tables if models change.

In production this would be replaced with something that can track and run database migrations such as **Alembic**.


### Testing

Tests use an in-memory SQLite database configured with SQLAlchemy's `StaticPool`, which forces all connections to share the same in-memory database (without this, each connection gets a fresh empty database).

The `client` fixture is function-scoped (pytest's default), meaning a fresh database is created and torn down for each test. This guarantees tests are fully isolated and order-independent.

## Notes
If this were a production app, I'd research how to "break glass" i.e. if I need the web server to do something that the framework doesn't allow via the happy path, how would I do that?