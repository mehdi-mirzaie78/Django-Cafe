# AGENTS.md

**Cuppa Cloud** — Online cafe app with a Django 5.2 / DRF backend (`backend/`) and a React 18 / TypeScript / Vite frontend (`frontend/`).

## Quick Start
- **Backend:** `cd backend && python manage.py runserver 127.0.0.1:8000` (with `backend/.venv` active)
- **Backend check:** `cd backend && python manage.py check`
- **Frontend:** `cd frontend && npm run dev` (serves `http://localhost:5173`, proxies `/media` → `:8000`)
- **Frontend build/typecheck:** `cd frontend && npm run build`

## Read Only What You Need
Load the focused doc matching your task instead of scanning the whole repo:

| Working on... | Read |
|---|---|
| Django apps, models, DRF APIs, auth, settings, DB, fixtures | `docs/backend.md` |
| Database schema & entity relationships (Mermaid ERD) | `docs/erd.md` |
| React pages, Chakra UI, React Query hooks, Zustand, Vite, TS | `docs/frontend.md` |
| Branches, commits, GitHub issues/PRs, `gh` CLI, security/fixture rules | `docs/workflow.md` |

## Non-Negotiable Rules
1. **Never commit secrets or real user data** — `backend/.env`, `backend/db.sqlite3`, `backend/media/`, and full `manage.py dumpdata` (which dumps `accounts.user`, `sessions.session`, `admin.logentry`) must stay out of Git. Never commit signed S3 URLs (`?AWSAccessKeyId=...`).
2. **CamelCase API contract** — Backend uses `djangorestframework-camel-case` for both rendering and parsing; frontend sends and receives `camelCase` JSON while Django models/serializers stay `snake_case`.
3. **Keep changes minimal & verified** — Run `manage.py check` (and tests once added) for backend changes and `npm run build` for frontend changes before committing.
4. **Branch-per-phase workflow** — Branch off `main` for each GitHub issue, open a PR referencing `Closes #<n>`, and merge back to `main`.
