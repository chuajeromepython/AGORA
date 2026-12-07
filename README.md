# AGORA

OCR-Based Automated Assessment and Agentic Console for Quiz Automation,
AI-Assisted Learning Plan Generation, and Student Retention Analytics.
ACTS Computer College - BSCS thesis, 2026.

## Prerequisites
- Git
- Python 3.11 or 3.12
- Node.js 20 LTS or newer
- (Optional) Docker Desktop for PostgreSQL. Not needed to start; SQLite is the default.

## Run it

**Terminal 1 - backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env               # Windows: copy .env.example .env
python -m scripts.seed             # creates dev accounts (password: agora123)
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs

**Terminal 2 - frontend**
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173  (log in with `teacher@agora.dev` / `agora123`)

**Tests:** `cd backend && pytest`

## Dev accounts (seed script, DEV ONLY)
| Email | Role |
|---|---|
| admin@agora.dev | super_admin |
| dean@agora.dev | college_admin |
| teacher@agora.dev | teacher |
| student@agora.dev | student |

## Structure
```
backend/app/
  core/     config, database, security (hashing + JWT)
  models/   SQLAlchemy tables (User + Role so far)
  api/      routes: auth, admin (+ deps.py for role-based access)
frontend/src/   React app (login + dashboard)
docs/           thesis proposal, diagrams
```

## Team workflow
- Branch from `main`: `feature/<module>-<desc>`; merge via pull request.
- Never commit `.env`, `*.db`, student data, or scanned sheets.
- Adding a Python package? Add it to `backend/requirements.txt` in the same PR.
