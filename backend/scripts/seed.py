"""Create dev accounts. Run from /backend:  python -m scripts.seed
DEV ONLY - these passwords are public. Never use them in deployment."""
from sqlalchemy import select

from app.core.db import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models import Role, User

ACCOUNTS = [
    ("admin@agora.dev", "Super Admin", Role.super_admin),
    ("dean@agora.dev", "Demo College Admin", Role.college_admin),
    ("teacher@agora.dev", "Demo Teacher", Role.teacher),
    ("student@agora.dev", "Demo Student", Role.student),
]

Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    for email, name, role in ACCOUNTS:
        if db.scalar(select(User).where(User.email == email)):
            print("exists :", email)
            continue
        db.add(User(email=email, full_name=name, role=role,
                    hashed_password=hash_password("agora123")))
        print("created:", email)
    db.commit()
print("Done. Password for all: agora123")
