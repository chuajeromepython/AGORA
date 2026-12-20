"""ID upload (requester) and ID review (super admin)."""
import hashlib
import hmac
import re
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.core.config import settings
from app.core.db import get_db
from app.models import AccessRequest, AccessRequestStatus, Role, User
from app.models.access_document import AccessDocumentType, AccessRequestDocument
from app.services.college_account import create_college_account
from app.services.email import EmailSendError
from app.services.review_email import send_decision, send_meeting_invite

router = APIRouter(prefix="/api", tags=["access-review"])

# Outside the frontend and listed in .gitignore, so the IDs are never public or committed.
UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads" / "access_requests"
MAX_BYTES = 5 * 1024 * 1024

super_admin = require_roles(Role.super_admin)


def upload_token(req: AccessRequest) -> str:
    """Proof that this browser verified the email. Stops uploads to other people's requests."""
    msg = f"upload:{req.id}:{req.email_confirmed_at.isoformat()}".encode()
    return hmac.new(settings.secret_key.encode(), msg, hashlib.sha256).hexdigest()


def _read_id(upload: UploadFile) -> tuple[bytes, str, str]:
    """Return (content, mime type, extension). The type comes from the bytes, not the filename."""
    data = upload.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Each file must be 5 MB or smaller.")
    if data.startswith(b"\xff\xd8\xff"):
        return data, "image/jpeg", ".jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return data, "image/png", ".png"
    if data.startswith(b"%PDF-"):
        return data, "application/pdf", ".pdf"
    raise HTTPException(415, "Please upload a JPG, PNG or PDF file.")


@router.post("/access-requests/documents")
def upload_documents(
    requestId: int = Form(...),
    token: str = Form(...),
    firstName: str = Form(...),
    middleInitial: str = Form(""),
    lastName: str = Form(...),
    suffix: str = Form(""),
    position: str = Form(...),
    employeeNo: str = Form(""),
    mobile: str = Form(...),
    govId: UploadFile = File(...),
    staffId: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    req = db.get(AccessRequest, requestId)
    if (
        req is None
        or req.status != AccessRequestStatus.email_confirmed
        or not hmac.compare_digest(token.encode(), upload_token(req).encode())
    ):
        raise HTTPException(400, "This request can\u2019t accept uploads.")

    first, last, position = firstName.strip(), lastName.strip(), position.strip()
    initial = middleInitial.strip().rstrip(".").upper()
    mobile = mobile.strip()
    if not (first and last and position):
        raise HTTPException(422, "Please enter your first name, last name and position.")
    if len(initial) > 3 or len(first) > 100 or len(last) > 100 or len(position) > 100:
        raise HTTPException(422, "One of your answers is too long.")
    if len(re.sub(r"\D", "", mobile)) < 7 or len(mobile) > 30:
        raise HTTPException(422, "Please enter a valid mobile number.")

    files = {
        AccessDocumentType.government_id: (govId, _read_id(govId)),
        AccessDocumentType.school_staff_id: (staffId, _read_id(staffId)),
    }
    folder = UPLOAD_ROOT / str(req.id)
    folder.mkdir(parents=True, exist_ok=True)

    for doc_type, (upload, (data, mime, ext)) in files.items():
        path = folder / f"{doc_type.value}{ext}"
        path.write_bytes(data)
        doc = db.scalar(
            select(AccessRequestDocument).where(
                AccessRequestDocument.request_id == req.id,
                AccessRequestDocument.doc_type == doc_type,
            )
        ) or AccessRequestDocument(request_id=req.id, doc_type=doc_type)
        doc.file_path = str(path.relative_to(UPLOAD_ROOT))
        doc.original_name = (upload.filename or "")[:255]
        doc.mime_type = mime
        doc.size_bytes = len(data)
        db.add(doc)

    req.contact_first_name = first
    req.contact_middle_initial = initial or None
    req.contact_last_name = last
    req.contact_suffix = suffix.strip()[:20] or None
    req.contact_position = position
    req.contact_employee_no = employeeNo.strip()[:50] or None
    req.contact_mobile = mobile
    req.status = AccessRequestStatus.under_review
    db.commit()
    return {"submitted": True}


# ---------------------------------------------------------------------------
# Super admin
# ---------------------------------------------------------------------------
class MeetingBody(BaseModel):
    meetLink: str
    schedule: datetime
    note: str = ""


class DecisionBody(BaseModel):
    approve: bool
    note: str = ""


def _get(db: Session, request_id: int, *allowed: AccessRequestStatus) -> AccessRequest:
    req = db.get(AccessRequest, request_id)
    if req is None:
        raise HTTPException(404, "Request not found.")
    if req.status not in allowed:
        raise HTTPException(409, "This action isn\u2019t available for the request\u2019s current status.")
    return req


@router.get("/admin/access-requests")
def list_requests(user: User = Depends(super_admin), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(AccessRequest)
        .where(AccessRequest.status.in_(
            (AccessRequestStatus.under_review, AccessRequestStatus.meeting_sent)
        ))
        .order_by(AccessRequest.created_at)
    ).all()
    return [
        {
            "id": r.id,
            "status": r.status.value,
            "schoolName": r.school_name,
            "schoolCode": r.school_code,
            "email": r.email,
            "contactNumber": r.contact_number,
            "address": r.address,
            "requesterName": " ".join(
                p for p in (
                    r.contact_first_name,
                    f"{r.contact_middle_initial}." if r.contact_middle_initial else None,
                    r.contact_last_name,
                    r.contact_suffix,
                ) if p
            ) or None,
            "requesterPosition": r.contact_position,
            "requesterEmployeeNo": r.contact_employee_no,
            "requesterMobile": r.contact_mobile,
            "reviewNotes": r.review_notes,
        }
        for r in rows
    ]


@router.get("/admin/access-requests/{request_id}/documents/{doc_type}")
def view_document(
    request_id: int,
    doc_type: AccessDocumentType,
    user: User = Depends(super_admin),
    db: Session = Depends(get_db),
):
    doc = db.scalar(
        select(AccessRequestDocument).where(
            AccessRequestDocument.request_id == request_id,
            AccessRequestDocument.doc_type == doc_type,
        )
    )
    if doc is None or not (UPLOAD_ROOT / doc.file_path).is_file():
        raise HTTPException(404, "File not found.")
    return FileResponse(
        UPLOAD_ROOT / doc.file_path,
        media_type=doc.mime_type,
        headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
    )


@router.post("/admin/access-requests/{request_id}/meeting")
def send_meeting(
    request_id: int,
    body: MeetingBody,
    user: User = Depends(super_admin),
    db: Session = Depends(get_db),
):
    req = _get(db, request_id, AccessRequestStatus.under_review, AccessRequestStatus.meeting_sent)
    link = body.meetLink.strip()
    if not link.startswith("https://meet.google.com/"):
        raise HTTPException(422, "Paste a link that starts with https://meet.google.com/")
    try:
        send_meeting_invite(
            req.email, req.school_name, link,
            body.schedule.strftime("%B %d, %Y at %I:%M %p"), body.note.strip(),
        )
    except EmailSendError:
        raise HTTPException(502, "The email could not be sent. Please try again.")
    req.status = AccessRequestStatus.meeting_sent
    db.commit()
    return {"status": req.status.value}


@router.post("/admin/access-requests/{request_id}/decision")
def decide(
    request_id: int,
    body: DecisionBody,
    user: User = Depends(super_admin),
    db: Session = Depends(get_db),
):
    # Approval needs the appointment first. Rejection is allowed earlier (e.g. fake IDs).
    allowed = [AccessRequestStatus.meeting_sent]
    if not body.approve:
        allowed.append(AccessRequestStatus.under_review)
    req = _get(db, request_id, *allowed)
    credentials = create_college_account(db, req, user.id) if body.approve else None
    req.status = AccessRequestStatus.approved if body.approve else AccessRequestStatus.rejected
    db.flush()  # fail on a database error before any email goes out
    try:
        send_decision(req.email, req.school_name, body.approve, body.note.strip(), credentials)
    except EmailSendError:
        db.rollback()
        raise HTTPException(502, "The email could not be sent. Please try again.")
    db.commit()
    return {"status": req.status.value}