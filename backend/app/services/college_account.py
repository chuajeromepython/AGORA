"""Creates the college and its school admin account when a request is approved (PostgreSQL)."""
import secrets

from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import AccessRequest


def create_college_account(db: Session, req: AccessRequest, reviewer_id: int) -> tuple[str, str]:
    """Returns (email, temporary password). The caller commits, or rolls back if the email fails."""
    email = req.email.strip().lower()
    if db.execute(text("SELECT 1 FROM users WHERE lower(email) = :e"), {"e": email}).first():
        raise HTTPException(409, "An account with this email already exists.")

    name = req.school_name[:200]
    code = (req.school_code or f"REQ-{req.id}")[:30]
    taken = db.execute(
        text("SELECT name, address_line FROM colleges WHERE college_code = :c"), {"c": code}
    ).first()
    if taken:
        if (taken[0], taken[1]) == (name, (req.address or "")[:255]):
            raise HTTPException(409, "This school already has an account.")
        code = f"{code[:20]}-{req.id}"  # another campus sharing the same code

    college_id = db.execute(
        text(
            "INSERT INTO colleges (name, college_code, college_type, address_line, phone, email, website, created_by) "
            "VALUES (:name, :code, :type, :address, :phone, :email, :website, :by) RETURNING id"
        ),
        {
            "name": name,
            "code": code,
            "type": (req.school_type or "")[:50],
            "address": (req.address or "")[:255],
            "phone": (req.contact_number or "")[:30],
            "email": email,
            "website": (req.website or "")[:255],
            "by": reviewer_id,
        },
    ).scalar_one()

    password = secrets.token_urlsafe(9)  # 12 random characters
    user_id = db.execute(
        text(
            "INSERT INTO users (college_id, role, email, username, password_hash, first_name, middle_name, "
            "last_name, suffix, phone, must_change_password, is_active, created_by) "
            "VALUES (:college, 'college_admin', :email, :username, :hash, :first, :middle, :last, :suffix, "
            ":phone, TRUE, TRUE, :by) RETURNING id"
        ),
        {
            "college": college_id,
            "email": email,
            "username": email if len(email) <= 50 else None,  # the column holds 50 characters
            "hash": hash_password(password),
            "first": (req.contact_first_name or "School")[:100],
            "middle": req.contact_middle_initial,
            "last": (req.contact_last_name or "Admin")[:100],
            "suffix": req.contact_suffix,
            "phone": req.contact_mobile,
            "by": reviewer_id,
        },
    ).scalar_one()
    db.execute(
        text("INSERT INTO college_admins (user_id, employee_no, position) VALUES (:u, :emp, :pos)"),
        {"u": user_id, "emp": req.contact_employee_no, "pos": (req.contact_position or "Registrar")[:100]},
    )

    db.execute(
        text(
            "UPDATE access_requests SET college_id = :college, reviewed_by = :by, reviewed_at = NOW() "
            "WHERE id = :id"
        ),
        {"college": college_id, "by": reviewer_id, "id": req.id},
    )
    return email, password