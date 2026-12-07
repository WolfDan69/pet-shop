import os
from uuid import uuid4

import pytest
from dotenv import load_dotenv
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.schema import CreateSchema, DropSchema

from app.core.config import BACKEND_DIR
from app.db.base import Base
from app.db.session import get_db
from app.main import create_app

load_dotenv(BACKEND_DIR / '.env')


@pytest.fixture
def api():
    url = os.environ.get('TEST_DATABASE_URL')
    if not url:
        pytest.fail('Set TEST_DATABASE_URL in backend/.env to run PostgreSQL integration tests.')
    root_engine = create_engine(url)
    assert root_engine.dialect.name == 'postgresql', 'Tests require PostgreSQL, not SQLite.'
    schema = 'test_' + uuid4().hex
    with root_engine.begin() as connection:
        connection.execute(CreateSchema(schema))
    engine = root_engine.execution_options(schema_translate_map={None: schema})
    try:
        Base.metadata.create_all(engine)
        app = create_app()

        def test_db():
            with Session(engine, expire_on_commit=False) as session:
                try:
                    yield session
                except Exception:
                    session.rollback()
                    raise

        app.dependency_overrides[get_db] = test_db
        with TestClient(app) as client:
            yield client, engine
    finally:
        with root_engine.begin() as connection:
            connection.execute(DropSchema(schema, cascade=True))
        root_engine.dispose()
