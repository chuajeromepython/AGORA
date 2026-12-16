"""Public endpoint: checks the Request Access form against the HEI reference list."""
import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.hei import HEI
from app.services.hei import find_hei, normalize_code, normalize_name

router = APIRouter(prefix="/api/access-requests", tags=["access-requests"])


class HEICheck(BaseModel):
    heiName: str
    heiCode: str
    type: str
    email: str
    contactNumber: str
    address: str
    website: str = ""
    region: str


def _words(text: str | None) -> str:
    """Lowercase letters/digits only, so punctuation and spacing never cause a mismatch."""
    return re.sub(r"[^a-z0-9]+", " ", (text or "").lower()).strip()


def _site(text: str | None) -> str:
    t = re.sub(r"^https?://", "", (text or "").strip().lower())
    return re.sub(r"^www\.", "", t).rstrip("/")


def _emails(text: str | None) -> set[str]:
    return {e.strip().lower() for e in re.split(r"[;,\s]+", text or "") if e.strip()}


def _numbers(text: str | None) -> list[str]:
    parts = re.split(r"[;,/]", text or "")
    return [d for d in (re.sub(r"\D+", "", p) for p in parts) if d]


def _phone_matches(given: str, stored: str | None) -> bool:
    g = re.sub(r"\D+", "", given)
    if not g:
        return False
    for s in _numbers(stored):
        if g == s or (min(len(g), len(s)) >= 7 and (g.endswith(s) or s.endswith(g))):
            return True
    return False


def _row_matches(row: HEI, b: HEICheck) -> bool:
    """Every value the user typed must agree with this HEI row."""
    if normalize_name(b.heiName) != row.name_normalized:
        return False
    if normalize_code(b.heiCode) != row.code_normalized:
        return False
    if b.type.strip() != (row.type or "").strip():
        return False
    if b.email.strip().lower() not in _emails(row.email):
        return False
    if not _phone_matches(b.contactNumber, row.contact_number):
        return False
    if _words(b.address) != _words(row.address):
        return False
    if _words(b.region) != _words(row.region):
        return False
    if b.website.strip() and _site(b.website) != _site(row.website):
        return False  # website is optional, but if given it must match
    return True


@router.post("/check")
def check_request(body: HEICheck, db: Session = Depends(get_db)):
    """Returns {"matched": true/false}. Deliberately does not say which field was wrong,
    so the endpoint cannot be used to read the HEI list one field at a time."""
    if db.scalar(select(HEI.id).limit(1)) is None:
        # Never tell the user "no match" when the school list simply isn't loaded.
        raise HTTPException(503, "The school list has not been loaded yet.")
    candidates = find_hei(db, body.heiName, body.heiCode)
    return {"matched": any(_row_matches(r, body) for r in candidates)}