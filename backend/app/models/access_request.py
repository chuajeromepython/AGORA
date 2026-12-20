import enum
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Index, Integer, String, Text, func, text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


def utcnow() -> datetime:
    """Naive UTC, matching the TIMESTAMP columns in agora_access_requests.sql."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class AccessRequestStatus(str, enum.Enum):
    pending_email = "pending_email"      # form submitted, verification code sent
    email_confirmed = "email_confirmed"  # code entered correctly; may upload IDs
    under_review = "under_review"
    meeting_sent = "meeting_sent"
    approved = "approved"
    rejected = "rejected"
    expired = "expired"


class AccessRequest(Base):
    """A school's "Request access" submission. Mirrors access_requests in agora_access_requests.sql.

    Only the columns the email-verification step needs exist so far; the rest of the SQL
    table (documents, review, college link) is added when those steps are built.
    """

    __tablename__ = "access_requests"

    id: Mapped[int] = mapped_column(primary_key=True)
    status: Mapped[AccessRequestStatus] = mapped_column(
        Enum(AccessRequestStatus, name="access_request_status"),
        default=AccessRequestStatus.pending_email,
    )

    # What the requester typed
    school_name: Mapped[str] = mapped_column(String(255))
    school_code: Mapped[str | None] = mapped_column(String(20))
    school_type: Mapped[str | None] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255))
    contact_number: Mapped[str | None] = mapped_column(String(50))
    address: Mapped[str | None] = mapped_column(Text)
    website: Mapped[str | None] = mapped_column(String(255))
    region: Mapped[str | None] = mapped_column(String(50))

    # Result of checking the HEI list at submit time
    hei_id: Mapped[int | None] = mapped_column(ForeignKey("hei.id", ondelete="SET NULL"))
    in_hei_list: Mapped[bool] = mapped_column(Boolean, default=False)

    # Email verification: only a keyed hash of the 6-digit code is stored, never the code.
    confirm_token_hash: Mapped[str | None] = mapped_column(Text, unique=True)
    confirm_expires_at: Mapped[datetime | None] = mapped_column(DateTime)
    email_confirmed_at: Mapped[datetime | None] = mapped_column(DateTime)
    code_attempts: Mapped[int] = mapped_column(Integer, default=0)    # wrong guesses on the current code
    code_send_count: Mapped[int] = mapped_column(Integer, default=0)  # codes emailed in this window
    code_sent_at: Mapped[datetime | None] = mapped_column(DateTime)

    # Who is making the request (asked on the ID-upload step)
    contact_first_name: Mapped[str | None] = mapped_column(String(100))
    contact_middle_initial: Mapped[str | None] = mapped_column(String(5))
    contact_last_name: Mapped[str | None] = mapped_column(String(100))
    contact_suffix: Mapped[str | None] = mapped_column(String(20))
    contact_position: Mapped[str | None] = mapped_column(String(100))
    contact_employee_no: Mapped[str | None] = mapped_column(String(50))
    contact_mobile: Mapped[str | None] = mapped_column(String(30))

    review_notes: Mapped[str | None] = mapped_column(Text)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)

    __table_args__ = (
        # One open request per email address (same rule as the SQL file).
        Index(
            "uq_open_access_request_email",
            func.lower(email),
            unique=True,
            postgresql_where=text(
                "status IN ('pending_email', 'email_confirmed', 'under_review', 'meeting_sent')"
            ),
            sqlite_where=text(
                "status IN ('pending_email', 'email_confirmed', 'under_review', 'meeting_sent')"
            ),
        ),
        Index("idx_access_requests_status", "status", "created_at"),
    )