import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlmodel import SQLModel

from backend.main import create_app

TEST_DATABASE_URL = "sqlite:///:memory:"


@pytest.fixture(name="client")
def client_fixture():
    test_engine = create_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    test_app = create_app(eng=test_engine, seed=False)

    with TestClient(test_app, raise_server_exceptions=True) as client:
        yield client

    SQLModel.metadata.drop_all(test_engine)
