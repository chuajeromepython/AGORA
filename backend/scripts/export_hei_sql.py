"""Turn the HEI Excel file into a plain SQL file (INSERT statements) for the `hei` table.

Usage (from the backend/ folder, venv active):
    python -m scripts.export_hei_sql path/to/hei.xlsx [agora_hei_data.sql]

Then load it with psql, after agora_schema.sql and agora_access_requests.sql:
    psql -U agora -d agora -f agora_hei_data.sql

The cleaning rules are the same as scripts.import_hei (it shares read_rows).
The generated file replaces the whole `hei` table inside one transaction, so it is safe to re-run.
"""
import sys
from datetime import date
from pathlib import Path

from scripts.import_hei import read_rows

COLUMNS = ["name", "code", "type", "email", "contact_number", "address", "website",
           "region", "is_new", "name_normalized", "code_normalized"]
BATCH = 500


def lit(value) -> str:
    """Render a Python value as a PostgreSQL literal."""
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    return "'" + str(value).replace("\x00", "").replace("'", "''") + "'"


def main() -> None:
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) == 3 else Path("agora_hei_data.sql")
    if not src.exists():
        sys.exit(f"File not found: {src}")

    rows = read_rows(src)
    cols = ", ".join(COLUMNS)
    with out.open("w", encoding="utf-8", newline="\n") as f:
        f.write(f"-- AGORA: HEI reference data ({len(rows)} schools)\n")
        f.write(f"-- Generated from {src.name} on {date.today()} by scripts/export_hei_sql.py\n")
        f.write("-- Run AFTER agora_schema.sql and agora_access_requests.sql:\n")
        f.write("--   psql -U agora -d agora -f agora_hei_data.sql\n")
        f.write("-- Replaces the whole hei table. Do not edit by hand; regenerate from the Excel file.\n\n")
        f.write("SET client_encoding = 'UTF8';\nBEGIN;\n\nDELETE FROM hei;\n\n")
        for i in range(0, len(rows), BATCH):
            f.write(f"INSERT INTO hei ({cols}) VALUES\n")
            f.write(",\n".join("(" + ", ".join(lit(r[c]) for c in COLUMNS) + ")"
                               for r in rows[i:i + BATCH]))
            f.write(";\n\n")
        f.write("COMMIT;\n")
    print(f"Wrote {len(rows)} schools to {out} ({out.stat().st_size // 1024} KB).")


if __name__ == "__main__":
    main()
