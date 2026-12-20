-- ============================================================
-- AGORA: HEI reference list + college access requests
-- Additive migration. Run AFTER agora_schema.sql:
--   psql -U postgres -d agora -f agora_access_requests.sql
--
-- Safe to re-run: nothing here is dropped, and re-running does not
-- touch the data already in `hei` or `access_requests`.
-- (agora_schema.sql wipes its own tables on every run; these tables
--  are not in its DROP list, so they survive it as well. After a
--  schema re-run, the FKs to colleges/users are removed by the
--  CASCADE, so drop these three tables and re-run this file.)
-- ============================================================

-- ------------------------------------------------------------
-- Enum types
-- ------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE access_request_status AS ENUM (
        'pending_email',    -- form submitted, confirmation email sent
        'email_confirmed',  -- requester clicked Confirm; may upload IDs
        'under_review',     -- both IDs uploaded; waiting for the super admin
        'meeting_sent',     -- admin emailed the Google Meet link
        'approved',         -- college + college admin account created
        'rejected',
        'expired'           -- never confirmed within the time limit
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE access_document_type AS ENUM ('government_id', 'school_staff_id');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ------------------------------------------------------------
-- HEI reference list (imported from hei.xlsx by scripts/import_hei.py)
-- Reference data: not unique on name or code (several campuses share
-- a name; a few codes repeat; 265 rows have no code at all).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hei (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20),
    type VARCHAR(100) NOT NULL,
    email TEXT, -- may hold several addresses, ';'-separated
    contact_number TEXT,
    address TEXT,
    website TEXT,
    region VARCHAR(50) NOT NULL,
    is_new BOOLEAN NOT NULL DEFAULT FALSE, -- source name carried a "NEW" tag
    name_normalized VARCHAR(255) NOT NULL, -- lookup keys, see app/services/hei.py
    code_normalized VARCHAR(20)
);

CREATE INDEX IF NOT EXISTS ix_hei_name_normalized ON hei (name_normalized);

CREATE INDEX IF NOT EXISTS ix_hei_code_normalized ON hei (code_normalized);

CREATE INDEX IF NOT EXISTS ix_hei_region ON hei (region);

-- ------------------------------------------------------------
-- Access requests ("Request access" on the landing page)
-- Flow: submit form -> confirm email -> upload 2 IDs -> admin review
--       -> Google Meet -> approve (creates a college + college admin).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS access_requests (
    id                  BIGSERIAL PRIMARY KEY,
    status              access_request_status NOT NULL DEFAULT 'pending_email',

-- What the requester typed (mirrors the columns of hei.xlsx)
school_name VARCHAR(255) NOT NULL,
school_code VARCHAR(20),
school_type VARCHAR(100),
email VARCHAR(255) NOT NULL, -- confirmation email goes here
contact_number VARCHAR(50),
address TEXT,
website VARCHAR(255),
region VARCHAR(50),

-- Result of checking the HEI list at submit time
hei_id BIGINT REFERENCES hei (id) ON DELETE SET NULL, -- NULL = school not in the list
in_hei_list BOOLEAN NOT NULL DEFAULT FALSE, -- snapshot at submit time (hei_id can be nulled by a re-import)

-- Who the admin will talk to; filled in on the ID-upload step.
-- Needed because the college admin's login (users) requires a name.
contact_first_name VARCHAR(100), contact_last_name VARCHAR(100),

-- Email confirmation: only the hash is stored; the raw token lives in the email link
confirm_token_hash TEXT UNIQUE,
confirm_expires_at TIMESTAMP,
email_confirmed_at TIMESTAMP,
code_attempts INT NOT NULL DEFAULT 0,
code_send_count INT NOT NULL DEFAULT 0,
code_sent_at TIMESTAMP,

-- Admin review


documents_submitted_at TIMESTAMP,
    meeting_sent_at     TIMESTAMP,
    reviewed_by         BIGINT REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at         TIMESTAMP,
    review_notes        TEXT,
    college_id          BIGINT REFERENCES colleges(id) ON DELETE SET NULL,   -- set on approval

    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_approved_has_college CHECK (status <> 'approved' OR college_id IS NOT NULL)
);

-- Who is making the request (asked on the ID-upload step). Copied to the
-- college admin's account when the request is approved.
-- Safe to re-run; also upgrades a table created by an older copy of this file.
ALTER TABLE access_requests
ADD COLUMN IF NOT EXISTS contact_first_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS contact_middle_initial VARCHAR(5),
ADD COLUMN IF NOT EXISTS contact_last_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS contact_suffix VARCHAR(20),
ADD COLUMN IF NOT EXISTS contact_position VARCHAR(100),
ADD COLUMN IF NOT EXISTS contact_employee_no VARCHAR(50),
ADD COLUMN IF NOT EXISTS contact_mobile VARCHAR(30);

-- One open request per email address (blocks form spam / duplicate requests)
CREATE UNIQUE INDEX IF NOT EXISTS uq_open_access_request_email ON access_requests (LOWER(email))
WHERE
    status IN (
        'pending_email',
        'email_confirmed',
        'under_review',
        'meeting_sent'
    );

CREATE INDEX IF NOT EXISTS idx_access_requests_status ON access_requests (status, created_at);

-- The two IDs. One row per type per request; re-uploading replaces the row.
-- file_path is a storage key on the server, never a public URL.
CREATE TABLE IF NOT EXISTS access_request_documents (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT NOT NULL REFERENCES access_requests (id) ON DELETE CASCADE,
    doc_type access_document_type NOT NULL,
    file_path TEXT NOT NULL,
    original_name VARCHAR(255),
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INT NOT NULL CHECK (size_bytes > 0),
    uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_request_doc_type UNIQUE (request_id, doc_type)
);

-- updated_at trigger (set_updated_at() is created by agora_schema.sql)
DROP TRIGGER IF EXISTS trg_access_requests_updated ON access_requests;

CREATE TRIGGER trg_access_requests_updated
    BEFORE UPDATE ON access_requests
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE access_requests
ADD COLUMN IF NOT EXISTS code_attempts INT NOT NULL DEFAULT 0;

ALTER TABLE access_requests
ADD COLUMN IF NOT EXISTS code_send_count INT NOT NULL DEFAULT 0;

ALTER TABLE access_requests
ADD COLUMN IF NOT EXISTS code_sent_at TIMESTAMP;