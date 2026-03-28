# Archa coding challenge

The backend uses venv. You need to run `source .venv/bin/activate` before running any python commands.

## Trade-offs & Production Notes

### Database migrations

The backend uses `SQLModel.metadata.create_all()` to initialise the schema on startup. This creates tables if they don't exist but will not apply changes to existing tables if models change.

In production this would be replaced with something that can track and run database migrations such as **Alembic**.


### Testing

Tests use an in-memory SQLite database configured with SQLAlchemy's `StaticPool`, which forces all connections to share the same in-memory database (without this, each connection gets a fresh empty database).

The `session` and `client` fixtures are function-scoped (pytest's default), meaning a fresh database is created and torn down for each test. This guarantees tests are fully isolated and order-independent.

Run tests with:
```bash
./scripts/backend-test.sh
```

## Notes
If this were a production app, I'd research how to "break glass" i.e. if I need the web server to do something that the framework doesn't allow via the happy path, how would I do that?