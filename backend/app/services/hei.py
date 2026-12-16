"""Helpers for matching a school typed into the request form against the HEI list."""
import re
import unicodedata

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.hei import HEI

_PAREN = re.compile(r"\([^)]*\)")           # "(formerly Eastern Laguna ...)"
_NON_ALNUM = re.compile(r"[^a-z0-9]+")
_TRAILING_NOISE = re.compile(r"\s+(new|inc)$")


def normalize_name(name: str) -> str:
    """'Peñablanca College, Inc. NEW' -> 'penablanca college'. Applied to both sides."""
    text = unicodedata.normalize("NFKD", name)
    text = "".join(c for c in text if not unicodedata.combining(c)).lower()
    text = _PAREN.sub(" ", text).replace("&", " and ")
    text = _NON_ALNUM.sub(" ", text).strip()
    while True:  # strip repeated trailing "inc" / "new"
        stripped = _TRAILING_NOISE.sub("", text)
        if stripped == text:
            return text
        text = stripped


def normalize_code(code: str | None) -> str | None:
    """'01112' and '1112' are the same code. Empty -> None."""
    if code is None:
        return None
    code = re.sub(r"\s+", "", str(code)).lstrip("0")
    return code or None


def find_hei(db: Session, name: str, code: str | None = None) -> list[HEI]:
    """Return matching HEI rows (empty list = school not in the list).

    1. HEI code, if given. 2. Otherwise (or if no code hit) the normalized name.
    Several rows can match: one name can have several campuses.
    """
    code_n = normalize_code(code)
    if code_n:
        rows = db.scalars(select(HEI).where(HEI.code_normalized == code_n)).all()
        if rows:
            return list(rows)
    name_n = normalize_name(name)
    if not name_n:
        return []
    return list(db.scalars(select(HEI).where(HEI.name_normalized == name_n)).all())
