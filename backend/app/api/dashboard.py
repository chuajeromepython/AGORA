"""Lightweight dashboard numbers for every role, read from the agora_schema.sql tables."""
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.db import get_db
from app.models import Role, User

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _scalar(db: Session, sql: str, **params):
    """One number, or None if the table is missing (for example on the SQLite quick start)."""
    try:
        return db.execute(text(sql), params).scalar()
    except Exception:
        db.rollback()  # a failed statement aborts the transaction on PostgreSQL
        return None


def _row(db: Session, sql: str, **params):
    try:
        return db.execute(text(sql), params).first()
    except Exception:
        db.rollback()
        return None


def _stats(db: Session, user: User) -> list[tuple[str, int | None]]:
    uid, cid = user.id, user.college_id

    if user.role == Role.super_admin:
        return [
            ("Active colleges", _scalar(db, "SELECT count(*) FROM colleges WHERE is_active")),
            ("Active users", _scalar(db, "SELECT count(*) FROM users WHERE is_active")),
            ("Teachers", _scalar(db, "SELECT count(*) FROM users WHERE role = 'teacher' AND is_active")),
            ("Students", _scalar(db, "SELECT count(*) FROM users WHERE role = 'student' AND is_active")),
            (
                "Open access requests",
                _scalar(
                    db,
                    "SELECT count(*) FROM access_requests "
                    "WHERE status IN ('under_review', 'meeting_sent')",
                ),
            ),
        ]

    if user.role == Role.college_admin:
        return [
            ("Teachers", _scalar(db, "SELECT count(*) FROM users WHERE role = 'teacher' AND is_active AND college_id = :c", c=cid)),
            ("Students", _scalar(db, "SELECT count(*) FROM users WHERE role = 'student' AND is_active AND college_id = :c", c=cid)),
            ("Departments", _scalar(db, "SELECT count(*) FROM departments WHERE college_id = :c", c=cid)),
            ("Programs", _scalar(db, "SELECT count(*) FROM programs WHERE college_id = :c", c=cid)),
            ("Classes", _scalar(db, "SELECT count(*) FROM classes WHERE college_id = :c", c=cid)),
        ]

    if user.role == Role.teacher:
        return [
            ("My classes", _scalar(db, "SELECT count(*) FROM classes WHERE teacher_id = :u", u=uid)),
            (
                "My students",
                _scalar(
                    db,
                    "SELECT count(DISTINCT e.student_id) FROM enrollments e "
                    "JOIN classes c ON c.id = e.class_id "
                    "WHERE c.teacher_id = :u AND e.status = 'enrolled'",
                    u=uid,
                ),
            ),
            (
                "Assessments",
                _scalar(
                    db,
                    "SELECT count(*) FROM assessments a JOIN classes c ON c.id = a.class_id WHERE c.teacher_id = :u",
                    u=uid,
                ),
            ),
            (
                "Scores to review",
                _scalar(
                    db,
                    "SELECT count(*) FROM answers an "
                    "JOIN assessments a ON a.id = an.assessment_id "
                    "JOIN classes c ON c.id = a.class_id "
                    "WHERE c.teacher_id = :u AND an.review_status = 'pending'",
                    u=uid,
                ),
            ),
        ]

    # student
    return [
        ("Enrolled classes", _scalar(db, "SELECT count(*) FROM enrollments WHERE student_id = :u AND status = 'enrolled'", u=uid)),
        ("Assessments received", _scalar(db, "SELECT count(*) FROM assessment_links WHERE student_id = :u", u=uid)),
        ("Submissions", _scalar(db, "SELECT count(*) FROM submissions WHERE student_id = :u", u=uid)),
    ]


@router.get("/summary")
def summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    college = None
    semester = None

    if user.college_id is not None:
        row = _row(db, "SELECT name, college_code FROM colleges WHERE id = :c", c=user.college_id)
        if row:
            college = {"name": row[0], "code": row[1]}

        sem = _row(
            db,
            "SELECT s.name::text, ay.name FROM semesters s "
            "JOIN academic_years ay ON ay.id = s.academic_year_id "
            "WHERE s.college_id = :c AND s.is_current",
            c=user.college_id,
        )
        if sem:
            semester = f"{sem[0].capitalize()} Semester, AY {sem[1]}"

    return {
        "role": user.role.value,
        "firstName": user.first_name,
        "college": college,
        "semester": semester,
        "stats": [{"label": label, "value": value} for label, value in _stats(db, user)],
    }