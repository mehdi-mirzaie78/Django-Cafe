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
5. **Mandatory pre-commit review & modular boundaries** — Review every change against the standards below before committing; do not let files grow into unmaintainable monoliths.

## Code Quality, Security & Modularity Standards

### Pre-Commit Review Gate (Required Before Every Commit)
Every staged diff must be explicitly reviewed across four lenses:
- **Security:** Enforce server-side authentication, ownership (`user=request.user`), and role/permission checks on every mutating or private endpoint. Validate all inputs server-side, never trust client-supplied prices, statuses, or transaction codes, honor soft-delete flags (`is_deleted=False`), and guard against XSS, injection, and secret leaks.
- **Best Practices:** Follow idiomatic Django/DRF (`select_related`/`prefetch_related` to avoid N+1 queries, `transaction.atomic()` for multi-write flows, pluggable service modules) and React/TypeScript (strict typing, no Rules-of-Hooks violations, accessible semantic HTML/ARIA, honest loading/error states).
- **Readability:** Use clear domain names, shallow control flow with early returns, and zero dead code, debug `console.log`s, or unexplained magic values.
- **Maintainability:** Keep business logic out of views and UI components (delegate to backend services/serializers and frontend hooks/stores), eliminate duplicated logic, and make small, atomic, easy-to-review commits.

### File Size & Component Extraction Policy
- **Extraction trigger:** Treat **~250 lines** for frontend components/pages and **~300 lines** for backend modules as a strict refactoring threshold. Whenever a file exceeds this threshold—or mixes multiple distinct responsibilities (e.g., data table + checkout form + inline create form)—extract cohesive sub-components, custom hooks, or backend service modules before committing.
- **Feature/domain folder grouping:** Group related extracted files into dedicated domain folders rather than dumping everything into flat directories (e.g., `frontend/src/components/checkout/`, `frontend/src/components/product/`, `frontend/src/components/profile/`, `backend/<app>/services/` or focused modules like `orders/payments.py`).
- **Meaningful boundaries only:** Split along clear domain or UI responsibilities; do not create trivial single-use wrapper files that fragment readability.
