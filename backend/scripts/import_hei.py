"""Load the HEI list from an Excel file into the `hei` table (SQLite or PostgreSQL).

Usage (from the backend/ folder, venv active):
    python -m scripts.import_hei path/to/hei.xlsx

Safe to re-run: the table is fully replaced inside one transaction.
"""
import re
import sys
from pathlib import Path

from openpyxl import load_workbook
from sqlalchemy import delete

from app.core.db import SessionLocal, engine
from app.models.hei import HEI
from app.services.hei import normalize_code, normalize_name

EXPECTED = ["HEI Name", "HEI Code", "Type", "Email", "Contact Number", "Address", "Website", "Region"]
_NEW_TAG = re.compile(r"\s+NEW\s*$")


def _clean(value) -> str | None:
    if value is None:
        return None
    text = re.sub(r"\s+", " ", str(value)).strip()
    return text or None


def read_rows(path: Path) -> list[dict]:
    ws = load_workbook(path, read_only=True, data_only=True).active
    rows = ws.iter_rows(values_only=True)
    header = [_clean(h) for h in next(rows)]
    if header[: len(EXPECTED)] != EXPECTED:
        sys.exit(f"Unexpected columns.\n  expected: {EXPECTED}\n  found:    {header}")

    out, seen = [], set()
    for r in rows:
        name, code, type_, email, phone, address, website, region = (_clean(c) for c in r[:8])
        if not name:
            continue
        is_new = bool(_NEW_TAG.search(name))
        name = _NEW_TAG.sub("", name)
        rec = dict(
            name=name, code=code, type=type_ or "Unknown", email=email, contact_number=phone,
            address=address, website=website, region=region or "Unknown", is_new=is_new,
            name_normalized=normalize_name(name), code_normalized=normalize_code(code),
        )
        key = (rec["name_normalized"], rec["code_normalized"], (address or "").lower())
        if key in seen:  # exact repeat of an earlier row
            continue
        seen.add(key)
        out.append(rec)
    return out


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    path = Path(sys.argv[1])
    if not path.exists():
        sys.exit(f"File not found: {path}")

    records = read_rows(path)
    HEI.__table__.create(bind=engine, checkfirst=True)
    with SessionLocal() as db, db.begin():
        db.execute(delete(HEI))
        db.bulk_insert_mappings(HEI, records)
    print(f"Imported {len(records)} HEIs into '{HEI.__tablename__}' ({engine.dialect.name}).")


if __name__ == "__main__":
    main()
