# Cuppa Cloud

A full-stack online cafe application built with **Django 5.2 / Django REST Framework** and **React 18 / TypeScript / Vite**.

## Features

- **Storefront & Catalog** — Landing page, category filtering, search, sorting, infinite-scroll menu grid, product detail view, and dark/light mode via Chakra UI.
- **Cart & Ordering** — UUID-backed shopping cart with stock checks, dine-in / takeaway / delivery order types, table listing, order checkout, and paginated order history.
- **Authentication & Profile** — Phone or email login, 3-step OTP registration (console output in dev, `sms.ir` when configured), custom JWT access/refresh tokens, and user dashboard.
- **API & Developer Experience** — Interactive Swagger UI & ReDoc (`drf-spectacular`), automatic `snake_case` ↔ `camelCase` JSON contract, Django Admin panel, and zero-infra local fallbacks (SQLite, in-memory cache, local media storage) with optional Redis and S3-compatible storage.

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Python 3.12+, Django 5.2 LTS, Django REST Framework, `django-filter`, `drf-nested-routers`, `drf-spectacular`, `djangorestframework-camel-case`, PyJWT, `django-storages` (S3 / local), Redis / LocMemCache |
| **Frontend** | React 18, TypeScript, Vite, Chakra UI v2, TanStack React Query v4, React Router, Zustand, Axios, React Hook Form, Zod |

## Project Structure

```text
.
├── backend/            # Django project & DRF apps (accounts, actions, core, home, orders, products)
│   ├── config/         # Settings, root URLs, WSGI/ASGI
│   ├── ERD/            # Entity-Relationship diagrams
│   └── fixture.json    # Sanitized demo catalog data (cafe, categories, products, tables, statuses)
├── frontend/           # React + TypeScript + Vite SPA
│   └── src/            # components, entities, hooks, pages, services, store
├── docs/               # Focused guides (backend, frontend, workflow, ERD)
└── AGENTS.md           # Concise entry point for contributors & coding agents
```

## Database ERD

See the up-to-date Mermaid Entity Relationship Diagram in [docs/erd.md](docs/erd.md) (legacy image diagrams are archived in `backend/ERD/`).

## Getting Started

### Prerequisites
- **Python 3.12+** (tested on 3.14)
- **Node.js 20+** and **npm**

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:
- **Linux / macOS:** `source .venv/bin/activate`
- **Windows (PowerShell):** `.\.venv\Scripts\Activate.ps1`

Install dependencies:
```bash
pip install -r requirements.txt
```

Copy the environment template and adjust values if needed:
```bash
cp .env.example .env
```
*(Redis, S3 storage, and `sms.ir` OTP variables are optional—leaving them unset uses local `LocMemCache`, local `FileSystemStorage`, and console OTP output.)*

Run migrations, create the superuser, seed realistic demo data (with images & video), and start the API server:
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py makesuperuser
python manage.py seed_data
python manage.py runserver 127.0.0.1:8000
```
*(Use `python manage.py seed_data --reset` to wipe & re-seed demo records, or `--offline` to generate local placeholder images without network access. `python manage.py loaddata fixture.json` also remains available for catalog-only seeding.)*

### 2. Frontend Setup

In a second terminal:
```bash
cd frontend
npm install
npm run dev
```

### Local URLs

| Service | URL |
|---|---|
| Frontend (Vite) | `http://localhost:5173/` |
| Backend API | `http://127.0.0.1:8000/api/v1/` |
| Swagger UI | `http://127.0.0.1:8000/api/v1/docs/swagger/` |
| ReDoc | `http://127.0.0.1:8000/api/v1/docs/redoc/` |
| Django Admin | `http://127.0.0.1:8000/admin/` |

### Seeded Demo Accounts (Local Testing Only)

Running `python manage.py seed_data` creates local test accounts (login with either **phone** or **email**, default password `DemoPass123!`, overridable via `--password`):

| Role | Phone | Email | Seeded Data |
|---|---|---|---|
| Customer | `09120000002` | `alex@cuppacloud.example` | 2 saved addresses, 2 sample orders |
| Customer | `09120000003` | `mina@cuppacloud.example` | 2 saved addresses, 1 sample order |
| Customer | `09120000004` | `daniel@cuppacloud.example` | 1 saved address |
| Staff (`is_staff`) | `09120000001` | `barista@cuppacloud.example` | 1 saved address |

> Do not run `seed_data` in production.

## API Overview (`/api/v1/`)

| Prefix | Endpoints |
|---|---|
| Cafe & Contact | `GET /cafe/`, `GET /contact/` |
| Catalog | `GET /products/`, `GET /products/{slug}/`, `GET /categories/` |
| Auth & Profile | `POST /accounts/auth/register/`, `/register/verify/`, `/register/complete/`, `/login/`, `/refresh-token/`, `/logout/`, `GET /accounts/profile/` |
| Cart | `POST/GET/DELETE /carts/`, `GET/POST/PATCH/DELETE /carts/{cart_id}/items/` |
| Orders & Tables | `GET/POST /orders/`, `GET/PATCH /orders/{id}/payment/`, `GET /tables/`, `GET /order-types/` |

## Previews

> Demo video and UI screenshots will be added here.

## Contributing

Contributions, issues, and feature requests are welcome. See [AGENTS.md](AGENTS.md) and the guides in [docs/](docs/) for architecture notes, security/fixture guidelines, and branch/PR conventions.

## License

This project is licensed under the [MIT License](LICENSE).
