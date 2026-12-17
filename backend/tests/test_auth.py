import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.db import Base, get_db
from app.core.security import hash_password
from app.main import app
from app.models import Role, User


@pytest.fixture()
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    with Session() as db:
        db.add(User(email="t@x.com", first_name="T", last_name="T", role=Role.teacher, password_hash=hash_password("pw12345")))
        db.add(User(email="a@x.com", first_name="T", last_name="T", role=Role.super_admin, password_hash=hash_password("pw12345")))
        db.commit()

    def override():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


def login(client, email, password="pw12345"):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_health(client):
    assert client.get("/api/health").json()["status"] == "ok"


def test_login_ok_and_me(client):
    token = login(client, "t@x.com").json()["access_token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200 and r.json()["role"] == "teacher"


def test_login_wrong_password(client):
    assert login(client, "t@x.com", "nope").status_code == 401


def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401


def test_rbac_teacher_blocked_admin_allowed(client):
    t = login(client, "t@x.com").json()["access_token"]
    a = login(client, "a@x.com").json()["access_token"]
    assert client.get("/api/admin/ping", headers={"Authorization": f"Bearer {t}"}).status_code == 403
    assert client.get("/api/admin/ping", headers={"Authorization": f"Bearer {a}"}).status_code == 200
