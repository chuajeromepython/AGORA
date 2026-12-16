"""Loads the HEI list automatically the first time the backend starts."""
from pathlib import Path

from sqlalchemy import select

from app.core.db import SessionLocal, engine
from app.models.hei import HEI

SEED_FILE = Path(__file__).resolve().parents[2] / "data" / "hei.xlsx"


def seed_hei_if_empty() -> None:
    """If the `hei` table is empty, fill it from backend/data/hei.xlsx.

    Does nothing when the table already has rows (for example after running
    agora_hei_data.sql on PostgreSQL), so it never overwrites existing data.
    """
    from scripts.import_hei import read_rows  # imported here to avoid a circular import

    HEI.__table__.create(bind=engine, checkfirst=True)
    with SessionLocal() as db:
        if db.scalar(select(HEI.id).limit(1)) is not None:
            return
        if not SEED_FILE.exists():
            print(f"[AGORA] The HEI list is empty and {SEED_FILE} was not found.")
            return
        records = read_rows(SEED_FILE)
        db.bulk_insert_mappings(HEI, records)
        db.commit()
        print(f"[AGORA] Loaded {len(records)} schools into the HEI list.")