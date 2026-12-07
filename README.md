# AGORA

OCR-Based Automated Assessment and Agentic Console for Quiz Automation,
AI-Assisted Learning Plan Generation, and Student Retention Analytics.
ACTS Computer College - BSCS thesis, 2026.

## Current status
The project skeleton runs. None of the thesis features are built yet.

**What works now**
- Backend (FastAPI): a health check, an interactive API page, login by
  email and password, and role-based access control. The four roles are
  `super_admin`, `college_admin`, `teacher` and `student`.
- Frontend (React): a landing page with a **Setup Status** section that
  shows whether the frontend is running and the backend is online.
- Automated tests for the health check, login and role access (5 tests).

**What does not exist yet**
- No user accounts, and no way to create them. The database starts empty, so
  you cannot log in yet. (The tests create their own temporary accounts.)
- No login page. The **Login** links on the landing page point to `/login`,
  which does not exist yet.
- No database migrations. Tables are created automatically when the backend
  starts. Alembic is installed but not set up.
- None of the planned features: classes, OCR scoring, Console, NoteBook,
  E-Class Record, analytics. These are built on top of this skeleton, one
  branch at a time.

## What you need installed
| Tool | Version | Check with |
|---|---|---|
| Git | any recent | `git --version` |
| Python | 3.11 or newer (3.12 and 3.14 both tested) | `python --version` |
| Node.js | 20 or newer | `node --version` |

If `python` is not recognized after installing, reinstall it and tick
**"Add python.exe to PATH"** on the first screen.

## Setup (one time)

### 1. Clone the repo
```powershell
git clone https://github.com/chuajeromepython/AGORA.git
cd AGORA
```

### 2. Backend setup
```powershell
cd backend
pip install -r requirements-dev.txt
copy .env.example .env
```
- `copy .env.example .env` makes your own local settings file. It is ignored
  by Git, so it never gets uploaded. On Mac/Linux use `cp` instead of `copy`.
- The default settings use a local SQLite database. The database file
  (`agora.db`) is created automatically in the `backend` folder the first
  time the backend starts. There are no accounts in it yet.
- The `SECRET_KEY` in `.env.example` is for local development only. Use a
  different one before deploying anywhere.
- A virtual environment (`python -m venv .venv`) is optional. Use one if you
  have other Python projects that might clash.

### 3. Frontend setup
Open a new terminal in the project folder:
```powershell
cd frontend
npm install
```

## Running the project (every time)
The backend and frontend are two separate programs. **Each needs its own
terminal, and both must stay open.**

**Terminal 1 - backend** (inside the `backend` folder)
```powershell
uvicorn app.main:app --reload
```
You should see `Uvicorn running on http://127.0.0.1:8000`.

**Terminal 2 - frontend** (inside the `frontend` folder)
```powershell
npm run dev
```
You should see `Local: http://localhost:5173/`.

## Check that it works
- http://localhost:5173 shows the AGORA landing page. Scroll down to **Setup
  Status** (or click **Status** in the menu). It should show **Frontend:
  running** and **Backend: online** in green.
- http://localhost:8000/api/health shows `{"status":"ok","app":"AGORA"}`.
- http://localhost:8000/docs shows the interactive API page.

If it says **Backend: offline**, the backend terminal is not running. Start
Terminal 1 again.

The landing page loads its fonts and icons from the internet. Without a
connection it still works, but looks plain and the icons are missing.

## Run the tests
```powershell
cd backend
pytest
```
You should see `5 passed`.

## Optional: PostgreSQL
SQLite is the default and needs no setup. To use PostgreSQL instead, start it
with Docker from the project folder:
```powershell
docker compose up -d
```
Then in `backend/.env`, comment out the SQLite `DATABASE_URL` line and use
the PostgreSQL one shown in `.env.example`. Restart the backend afterwards.

## Troubleshooting
| Problem | Fix |
|---|---|
| `Could not open requirements file` or `No module named app` | You are in the wrong folder. Run `cd backend` first. |
| Page says **Backend: offline** | Start the backend in its own terminal (Terminal 1 above). |
| `pip` / `python` not recognized | Python is not on PATH. Reinstall and tick "Add to PATH". |
| `uvicorn` not recognized | Run it as `python -m uvicorn app.main:app --reload`. |
| Port 8000 or 5173 already in use | Close the other program using it, or restart the computer. |
| Landing page has no icons or the wrong font | The page needs internet for fonts and icons. Check your connection. |
| Login link shows a blank or missing page | Expected for now. There is no login page yet. |
| `LF will be replaced by CRLF` warnings in Git | Harmless on Windows. Ignore them. |
| `git commit` asks who you are | Run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then commit again. |

## Project structure
```
backend/
  app/
    main.py          starts the API, creates tables on startup, health check
    core/
      config.py      settings read from .env
      db.py          database connection
      security.py    password hashing + login tokens
    models/
      user.py        the User table and the four roles
    api/
      auth.py        POST /api/auth/login, GET /api/auth/me
      admin.py       GET /api/admin/ping (example admin-only route)
      deps.py        helpers that check login and role
  tests/
    test_auth.py     the 5 automated tests
  .env.example       copy to .env for your local settings
  requirements.txt   packages the app needs
  requirements-dev.txt   adds the test and lint tools
frontend/
  index.html         page shell; loads fonts and icons
  src/main.jsx       starts React
  src/App.jsx        the landing page and the backend status check
  src/styles.css     all page styling
  src/api.js         how the frontend talks to the backend
docker-compose.yml   optional PostgreSQL
docs/                empty for now; for the thesis proposal and diagrams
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
