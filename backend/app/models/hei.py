from sqlalchemy import Boolean, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class HEI(Base):
    """Higher Education Institution reference list (imported from hei.xlsx).

    Reference data: loaded by `python -m scripts.import_hei`, never edited by users.
    Not unique on name or code: the source list has several campuses sharing one
    name, and a few codes that appear on more than one row.
    """

    __tablename__ = "hei"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    code: Mapped[str | None] = mapped_column(String(20))
    type: Mapped[str] = mapped_column(String(100))
    email: Mapped[str | None] = mapped_column(Text)  # may hold several addresses, ';'-separated
    contact_number: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    website: Mapped[str | None] = mapped_column(Text)
    region: Mapped[str] = mapped_column(String(50))
    is_new: Mapped[bool] = mapped_column(Boolean, default=False)  # source name had a "NEW" tag

    # Lookup keys (see app/services/hei.py). Indexed for fast matching.
    name_normalized: Mapped[str] = mapped_column(String(255), index=True)
    code_normalized: Mapped[str | None] = mapped_column(String(20), index=True)

    __table_args__ = (Index("ix_hei_region", "region"),)
