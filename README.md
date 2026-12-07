# AGORA

OCR-Based Automated Assessment and Agentic Console for Quiz Automation,
AI-Assisted Learning Plan Generation, and Student Retention Analytics.
ACTS Computer College - BSCS thesis, 2026.

## Current status
The project skeleton runs. The backend (FastAPI) serves an API with login and
role-based access, and the frontend (React) shows a status page confirming the
backend is online. Features (classes, OCR scoring, Console, NoteBook, E-Class
Record, analytics) are built on top of this, one branch at a time.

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
python -m scripts.seed
```
- `copy .env.example .env` makes your own local settings file. It is ignored
  by Git, so it never gets uploaded. On Mac/Linux use `cp` instead of `copy`.
- `python -m scripts.seed` creates a local database file (`agora.db`) with
  four dev accounts. You should see four `created:` lines.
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
- http://localhost:5173 shows **AGORA** with **Frontend: running** and
  **Backend: online** in green.
- http://localhost:8000/api/health shows `{"status":"ok","app":"AGORA"}`.
- http://localhost:8000/docs shows the interactive API page, where you can
  try the login endpoint with the dev accounts below.

If it says **Backend: offline**, the backend terminal is not running. Start
Terminal 1 again.

## Run the tests
```powershell
cd backend
pytest
```
You should see `5 passed`.

## Dev accounts (DEV ONLY)
Created by the seed script. Password for all: `agora123`

| Email | Role |
|---|---|
| admin@agora.dev | super_admin |
| dean@agora.dev | college_admin |
| teacher@agora.dev | teacher |
| student@agora.dev | student |

These passwords are public. Never use them in a real deployment.

## Troubleshooting
| Problem | Fix |
|---|---|
| `Could not open requirements file` or `No module named scripts` | You are in the wrong folder. Run `cd backend` first. |
| Page says **Backend: offline** | Start the backend in its own terminal (Terminal 1 above). |
| `pip` / `python` not recognized | Python is not on PATH. Reinstall and tick "Add to PATH". |
| `uvicorn` not recognized | Run it as `python -m uvicorn app.main:app --reload`. |
| Login says "Invalid email or password" | Run `python -m scripts.seed` in the `backend` folder. |
| Port 8000 or 5173 already in use | Close the other program using it, or restart the computer. |
| `LF will be replaced by CRLF` warnings in Git | Harmless on Windows. Ignore them. |
| `git commit` asks who you are | Run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then commit again. |

## Project structure
```
backend/
  app/
    main.py        starts the API
    core/          settings, database connection, password hashing + tokens
    models/        database tables (User and Role so far)
    api/           routes: auth (login), admin, and deps.py (role checks)
  scripts/seed.py  creates the dev accounts
  tests/           automated tests
frontend/
  src/App.jsx      the status page
  src/api.js       how the frontend talks to the backend
docs/              thesis proposal and diagrams
```

## Team workflow
1. Pull the latest code before you start: `git pull`
2. Make your own branch: `git checkout -b feature/<module>-<short-desc>`
   (example: `feature/class-models`)
3. Commit your work, then push: `git push -u origin feature/<module>-<short-desc>`
4. On GitHub, open a **pull request** into `main`. A teammate reviews and
   merges it. Nobody pushes straight to `main`.

Rules:
- Never commit `.env`, `*.db`, student data, scanned answer sheets, or
  passwords and API keys.
- If you add a Python package, add it to `backend/requirements.txt` in the
  same pull request, so everyone else gets it.
- Keep pull requests small, one feature each.
