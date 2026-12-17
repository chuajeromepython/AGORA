import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base
from app.models.access_request import utcnow


class AccessDocumentType(str, enum.Enum):
    government_id = "government_id"
    school_staff_id = "school_staff_id"


class AccessRequestDocument(Base):
    """One uploaded ID. Mirrors access_request_documents in agora_access_requests.sql."""

    __tablename__ = "access_request_documents"
    __table_args__ = (UniqueConstraint("request_id", "doc_type", name="uq_request_doc_type"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    request_id: Mapped[int] = mapped_column(ForeignKey("access_requests.id", ondelete="CASCADE"))
    doc_type: Mapped[AccessDocumentType] = mapped_column(
        Enum(AccessDocumentType, name="access_document_type")
    )
    file_path: Mapped[str] = mapped_column(Text)
    original_name: Mapped[str | None] = mapped_column(String(255))
    mime_type: Mapped[str] = mapped_column(String(100))
    size_bytes: Mapped[int] = mapped_column(Integer)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)