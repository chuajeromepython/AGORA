# AGORA

OCR-Based Automated Assessment and Agentic Console for Quiz Automation,
AI-Assisted Learning Plan Generation, and Student Retention Analytics.
ACTS Computer College - BSCS thesis, 2026.

## Current status
**What works now**
- Landing page, login by email and password, and a dashboard for each role.
- Request Access: school details are checked against the HEI list, the email is
  verified with a code, and two IDs are uploaded.
- Super admin review: send a Google Meet invite, then approve (creates the
  school admin account) or reject.

**Not working yet**
- Google sign-in (the backend has no `/api/auth/google` endpoint).
- Forced password change on first login.
- Classes, OCR scoring, Console, NoteBook, E-Class Record and analytics.

## What you need installed
Git, Python 3.11 or newer, Node.js 20 or newer, and Docker Desktop (running).
PostgreSQL is required: approving a school does not work on SQLite.

## Setup (one time)
Commands are for Windows PowerShell.

### 1. Get the code
New copy:
```powershell
git clone https://github.com/chuajeromepython/AGORA.git
cd AGORA
```
Then, until this work is merged into `main` (also for an existing copy):
```powershell
git fetch origin
git switch sprint001/frontend-landing-page
git pull
```
If Git complains about your uncommitted changes, run `git stash -u` first.

### 2. Start PostgreSQL
```powershell
docker compose up -d
```

### 3. Create the tables and accounts
Wait about 10 seconds, then run these from the project folder, **before**
starting the backend:
```powershell
docker compose cp backend/db db:/tmp/agora_db
docker compose exec db psql -U agora -d agora -v ON_ERROR_STOP=1 -f /tmp/agora_db/agora_schema.sql
docker compose exec db psql -U agora -d agora -v ON_ERROR_STOP=1 -f /tmp/agora_db/agora_access_requests.sql
docker compose exec db psql -U agora -d agora -v ON_ERROR_STOP=1 -f /tmp/agora_db/agora_hei_data.sql
```
`NOTICE` messages are normal. The super admin accounts are created by
`agora_schema.sql`; ask the repo owner privately for the passwords.

**Warning:** `agora_schema.sql` wipes its tables every time it runs.

Using pgAdmin instead of Docker: skip step 2, create a database named `agora`,
and run the three files in the same order in the Query Tool.

### 4. Backend setup
```powershell
cd backend
pip install -r requirements-dev.txt
copy .env.example .env
```
In `backend/.env`, replace the SQLite `DATABASE_URL` line with:
```
DATABASE_URL=postgresql+psycopg://agora:agora_dev@localhost:5432/agora
```
With pgAdmin, use your own PostgreSQL username and password in that line.

Leave the Brevo settings blank to print verification codes and temporary
passwords in the backend terminal. To send real emails, fill in
`BREVO_API_KEY` and `BREVO_SENDER_EMAIL`.

### 5. Frontend setup
From the project folder:
```powershell
cd frontend
npm install
```

## Running the project (every time)
Run `git pull`, then `docker compose up -d` from the project folder.

**Terminal 1 - backend** (inside `backend`)
```powershell
uvicorn app.main:app --reload
```
**Terminal 2 - frontend** (inside `frontend`)
```powershell
npm run dev
```
Open http://localhost:5173. The API page is at http://localhost:8000/docs.

After a pull, rerun `pip install -r requirements-dev.txt` or `npm install` if
packages changed. If the files in `backend/db` changed, you may need to rerun
step 3.

## Run the tests
```powershell
cd backend
pytest
```
You should see `5 passed`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `No module named app` | Run `cd backend` first. |
| Database password or role error | Another PostgreSQL may be using port 5432, or an old Docker volume has different credentials. |
| `uvicorn` not recognized | Run `python -m uvicorn app.main:app --reload`. |
| Port 8000 or 5173 already in use | Close the program using it. |

## Project structure
```
backend/app/       API (api/), database models (models/), services (services/)
backend/db/        PostgreSQL scripts, run in step 3
backend/data/      HEI list (hei.xlsx)
backend/scripts/   HEI import and export
backend/tests/     automated tests
frontend/src/      React pages, dashboards and login
docker-compose.yml PostgreSQL
```

## Team workflow
1. Pull the latest code before you start: `git pull`
2. Make your own branch, named after the sprint:
   `git checkout -b sprint<number>/<short-desc>`
   (examples: `sprint001/frontend-landing-page`, `sprint002/backend-login`)
3. Commit your work, then push: `git push -u origin sprint<number>/<short-desc>`
4. On GitHub, open a **pull request** into `main`. The repo owner reviews and
   approves it, and nobody merges their own pull request. Nobody pushes
   straight to `main`.

Rules:
- Never commit `.env`, `*.db`, student data, scanned answer sheets, or
  passwords and API keys.
- If you add a Python package, add it to `backend/requirements.txt` in the
  same pull request, so everyone else gets it.
- Keep pull requests small, one feature each.
