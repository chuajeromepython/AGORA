from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import access_requests, access_review, admin, auth, contact, dashboard
from app.core.config import settings
from app.core.db import Base, engine
import app.models  # noqa: F401  (registers tables)
from app.services.hei_seed import seed_hei_if_empty


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Quick start: auto-create tables. Switch to Alembic migrations once the ERD is final.
    Base.metadata.create_all(bind=engine)
    seed_hei_if_empty()  # loads backend/data/hei.xlsx the first time
    yield


app = FastAPI(title="AGORA API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(admin.router)
app.include_router(access_requests.router)
app.include_router(access_review.router)
app.include_router(contact.router)


#sanity check

@app.get("/api/health")
def health():
    return {"status": "ok", "app": "AGORA"}
