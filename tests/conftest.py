import os
import pytest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sqlalchemy.engine import make_url

# Point tests to the separate test database
database_url = os.getenv("DATABASE_URL")

if not database_url:
    raise RuntimeError("DATABASE_URL is not configured")

test_url = make_url(database_url).set(database="help_desk_test")

if test_url.database != "help_desk_test":
    raise RuntimeError("Tests must use help_desk_test database")

os.environ["DATABASE_URL"] = test_url.render_as_string(
    hide_password=False
)

# Import the app only after setting the test database URL
from sqlmodel import SQLModel
from fastapi.testclient import TestClient
from database import engine
from main import app


@pytest.fixture(autouse=True)
def reset_database():
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
    yield


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client