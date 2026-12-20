"""Public endpoint for the landing page contact form."""
import time
from collections import defaultdict, deque
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.services.contact_email import send_contact_message
from app.services.email import EmailSendError

router = APIRouter(prefix="/api/contact", tags=["contact"])

# Simple in-memory limit per IP so the form cannot be used to flood the inbox.
# (Resets when the server restarts; fine for one server process.)
MAX_PER_WINDOW = 5
WINDOW_SECONDS = 3600
_recent: dict[str, deque[float]] = defaultdict(deque)


class ContactMessage(BaseModel):
    fullName: str = Field(min_length=2, max_length=100)
    email: EmailStr
    role: Literal["Teacher", "Administrator", "Student", "Researcher", "Other"]
    institution: str = Field(min_length=2, max_length=200)
    subject: Literal["Demo Request", "Feedback", "Collaboration", "API Access", "Other"]
    message: str = Field(min_length=10, max_length=2000)
    # Honeypot: hidden in the page, so only bots fill it in.
    website: str = ""

    @field_validator("fullName", "institution", "message", mode="before")
    @classmethod
    def _strip(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("fullName", "institution")
    @classmethod
    def _single_line(cls, v: str) -> str:
        # These go into the email subject and header lines.
        if "\n" in v or "\r" in v:
            raise ValueError("must be a single line")
        return v


def _check_rate_limit(ip: str) -> None:
    now = time.monotonic()
    hits = _recent[ip]
    while hits and now - hits[0] > WINDOW_SECONDS:
        hits.popleft()
    if len(hits) >= MAX_PER_WINDOW:
        raise HTTPException(429, "Too many messages sent. Please try again later.")
    hits.append(now)


@router.post("", status_code=201)
def send_message(body: ContactMessage, request: Request):
    """Email the message to the AGORA inbox."""
    if body.website:
        # A bot filled the hidden field. Pretend it worked and send nothing.
        return {"ok": True}

    _check_rate_limit(request.client.host if request.client else "unknown")
    try:
        send_contact_message(
            full_name=body.fullName,
            email=body.email,
            role=body.role,
            institution=body.institution,
            subject=body.subject,
            message=body.message,
        )
    except EmailSendError:
        raise HTTPException(502, "We couldn’t send your message. Please try again in a moment.")
    return {"ok": True}