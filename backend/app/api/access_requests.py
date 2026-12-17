"""Public endpoints for the Request Access form.

/check   - does the form match the HEI reference list?
/        - create the request and email a 6-digit verification code
/verify  - the requester types the code from the email
/resend  - email a fresh code
"""
import hashlib
import hmac
import math
import re
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.access_review import upload_token
from app.core.config import settings
from app.core.db import get_db
from app.models.access_request import AccessRequest, AccessRequestStatus, utcnow
from app.models.hei import HEI
from app.services.email import EmailSendError, send_verification_code
from app.services.hei import find_hei, normalize_code, normalize_name

router = APIRouter(prefix="/api/access-requests", tags=["access-requests"])


class HEICheck(BaseModel):
    heiName: str
    heiCode: str
    type: str
    email: str = ""
    contactNumber: str = ""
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
    # Fields that are blank in our list cannot be compared, so they are skipped.
    if _emails(row.email) and b.email.strip().lower() not in _emails(row.email):
        return False
    if _numbers(row.contact_number) and not _phone_matches(b.contactNumber, row.contact_number):
        return False
    if _words(row.address) and _words(b.address) != _words(row.address):
        return False
    if _words(b.region) != _words(row.region):
        return False
    if b.website.strip() and _site(row.website) and _site(b.website) != _site(row.website):
        return False  # website is optional, but if given (and on file) it must match
    return True


def _missing_for(row: HEI) -> list[str]:
    """Details our list lacks for this school. The requester supplies them on the go."""
    needed = []
    if not _emails(row.email):
        needed.append("email")
    if not _numbers(row.contact_number):
        needed.append("contactNumber")
    if needed and not _site(row.website):
        needed.append("website")  # optional; only asked when the extra form shows anyway
    return needed


def _evaluate(db: Session, body: HEICheck) -> tuple[HEI | None, list[str]]:
    """Match the form against the HEI list. Returns (best matching row or None, missing details)."""
    if db.scalar(select(HEI.id).limit(1)) is None:
        # Never tell the user "no match" when the school list simply isn't loaded.
        raise HTTPException(503, "The school list has not been loaded yet.")
    matches = [r for r in find_hei(db, body.heiName, body.heiCode) if _row_matches(r, body)]
    if not matches:
        return None, []
    # If several campuses match, use the one that needs the fewest extra details.
    best = min(matches, key=lambda r: len(_missing_for(r)))
    return best, _missing_for(best)


@router.post("/check")
def check_request(body: HEICheck, db: Session = Depends(get_db)):
    """Returns {"matched": true/false}. Deliberately does not say which field was wrong,
    so the endpoint cannot be used to read the HEI list one field at a time."""
    row, missing = _evaluate(db, body)
    if row is None:
        return {"matched": False, "missing": []}
    # emailVerified is False when our list has no email for the school, so the supplied
    # address could not be checked: send that request to manual review.
    return {"matched": True, "missing": missing, "emailVerified": "email" not in missing}


# ---------------------------------------------------------------------------
# Email verification code
# ---------------------------------------------------------------------------
OPEN_STATUSES = (
    AccessRequestStatus.pending_email,
    AccessRequestStatus.email_confirmed,
    AccessRequestStatus.under_review,
    AccessRequestStatus.meeting_sent,
)


class AccessRequestCreate(HEICheck):
    email: EmailStr  # required here: the code is sent to this address


class VerifyBody(BaseModel):
    requestId: int
    code: str


class ResendBody(BaseModel):
    requestId: int


def _hash_code(request_id: int, code: str) -> str:
    """Keyed hash. A bare hash of a 6-digit code could be reversed in a blink."""
    msg = f"{request_id}:{code}".encode()
    return hmac.new(settings.secret_key.encode(), msg, hashlib.sha256).hexdigest()


def _too_many(message: str) -> HTTPException:
    return HTTPException(429, message)


def _check_can_send(req: AccessRequest, now) -> None:
    """Cooldown between emails, and a cap per hour, so the form cannot be used to spam
    an inbox or burn through the daily Brevo quota."""
    if req.code_sent_at is None:
        return
    elapsed = (now - req.code_sent_at).total_seconds()
    wait = settings.verification_resend_cooldown_seconds - elapsed
    if wait > 0:
        raise _too_many(f"Please wait {math.ceil(wait)} seconds before requesting another code.")
    if req.code_send_count >= settings.verification_max_sends_per_hour:
        if elapsed < 3600:
            raise _too_many("Too many codes requested. Please try again in an hour.")
        req.code_send_count = 0


def _issue_and_send(db: Session, req: AccessRequest) -> None:
    """Make a new code for `req`, save its hash, and email it. The old code stops working."""
    now = utcnow()
    _check_can_send(req, now)

    code = f"{secrets.randbelow(10**6):06d}"
    previous = (req.confirm_token_hash, req.confirm_expires_at, req.code_attempts,
                req.code_send_count, req.code_sent_at)
    req.confirm_token_hash = _hash_code(req.id, code)
    req.confirm_expires_at = now + timedelta(minutes=settings.verification_code_ttl_minutes)
    req.code_attempts = 0
    req.code_send_count = (req.code_send_count or 0) + 1
    req.code_sent_at = now
    db.commit()

    try:
        send_verification_code(req.email, req.school_name, code, settings.verification_code_ttl_minutes)
    except EmailSendError:
        # Undo, so the requester can try again straight away instead of waiting out the cooldown.
        (req.confirm_token_hash, req.confirm_expires_at, req.code_attempts,
         req.code_send_count, req.code_sent_at) = previous
        db.commit()
        raise HTTPException(502, "We couldn’t send the verification email. Please try again in a moment.")


@router.post("", status_code=201)
def create_request(body: AccessRequestCreate, db: Session = Depends(get_db)):
    """Save the request and email a 6-digit code. Re-checks the form on the server,
    because the browser's earlier /check result cannot be trusted."""
    row, missing = _evaluate(db, body)
    if row is None:
        raise HTTPException(
            422,
            "We couldn’t match your details with our list of schools. "
            "Please check them against the CHED list and try again.",
        )

    email = str(body.email).strip()

    # Testing only: clear earlier requests for the test address so it can be reused.
    if email.lower() in _emails(settings.test_emails):
        db.execute(delete(AccessRequest).where(func.lower(AccessRequest.email) == email.lower()))

    existing = db.scalar(
        select(AccessRequest).where(
            func.lower(AccessRequest.email) == email.lower(),
            AccessRequest.status.in_(OPEN_STATUSES),
        )
    )
    if existing is not None and existing.status != AccessRequestStatus.pending_email:
        raise HTTPException(409, "A request for this email address has already been submitted.")

    req = existing or AccessRequest(email=email)
    req.school_name = body.heiName.strip()
    req.school_code = body.heiCode.strip() or None
    req.school_type = body.type.strip()
    req.contact_number = body.contactNumber.strip() or None
    req.address = body.address.strip()
    req.website = body.website.strip() or None
    req.region = body.region.strip()
    req.hei_id = row.id
    req.in_hei_list = True
    req.review_notes = (
        "Email was not in the HEI list: supplied by the requester, so it was not checked "
        "against the list. Verify manually."
        if "email" in missing
        else None
    )
    try:
        if existing is None:
            db.add(req)
        db.flush()  # assigns req.id, which the code hash needs
        _issue_and_send(db, req)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "A request for this email address has already been submitted.")

    return {
        "requestId": req.id,
        "email": req.email,
        "emailVerified": "email" not in missing,
        "expiresInMinutes": settings.verification_code_ttl_minutes,
    }


@router.post("/verify")
def verify_code(body: VerifyBody, db: Session = Depends(get_db)):
    bad = HTTPException(400, "That code isn’t right. Check your email and try again.")
    req = db.get(AccessRequest, body.requestId)
    if req is None or req.status != AccessRequestStatus.pending_email or not req.confirm_token_hash:
        raise bad  # same answer as a wrong code: nothing to learn about other requests

    now = utcnow()
    if req.confirm_expires_at is None or now > req.confirm_expires_at:
        raise HTTPException(400, "That code has expired. Request a new one.")
    if req.code_attempts >= settings.verification_max_attempts:
        raise _too_many("Too many wrong attempts. Request a new code.")

    code = body.code.strip()
    if not (code.isdigit() and len(code) == 6) or not hmac.compare_digest(
        _hash_code(req.id, code), req.confirm_token_hash
    ):
        req.code_attempts += 1
        db.commit()
        left = settings.verification_max_attempts - req.code_attempts
        if left <= 0:
            raise _too_many("Too many wrong attempts. Request a new code.")
        raise HTTPException(
            400, f"That code isn’t right. You have {left} {'try' if left == 1 else 'tries'} left."
        )

    req.status = AccessRequestStatus.email_confirmed
    req.email_confirmed_at = now
    req.confirm_token_hash = None  # one-time use
    req.confirm_expires_at = None
    db.commit()
    return {"verified": True, "uploadToken": upload_token(req)}


@router.post("/resend")
def resend_code(body: ResendBody, db: Session = Depends(get_db)):
    req = db.get(AccessRequest, body.requestId)
    if req is None or req.status != AccessRequestStatus.pending_email:
        raise HTTPException(400, "This request can’t receive a new code. Please submit the form again.")
    _issue_and_send(db, req)
    return {"sent": True, "expiresInMinutes": settings.verification_code_ttl_minutes}