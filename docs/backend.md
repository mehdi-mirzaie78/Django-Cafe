# Backend Guide (`backend/`)

## Stack & Environment
- **Runtime:** Python 3.14 (`backend/.venv`), Django 5.2 LTS, DRF 3.18, SQLite (`backend/db.sqlite3`, gitignored).
- **Dependencies:** Pinned in `backend/requirements.txt`. Note: `smsir-python` imports `requests` at runtime without declaring it in package metadata, so `requests` must remain installed.
- **API Docs:** `/api/v1/docs/` (schema), `/api/v1/docs/swagger/`, `/api/v1/docs/redoc/`.
- **Admin:** `/admin/` (local dev superuser configured via `SUPERUSER_*` env vars and `manage.py makesuperuser`).

## App Map (`api/v1/`)
*(Full entity-relationship diagram: `docs/erd.md`)*

| App | Responsibility | Key Paths |
|---|---|---|
| `config` | Settings, root URLs, WSGI/ASGI | `config/settings.py`, `config/urls.py` |
| `core` | `BaseModel` (soft-delete timestamps), `SingletonModel`, `BaseAdmin`, validators (`phone_regex`, `name_regex`), base serializers/permissions | `core/models.py`, `core/admin.py` |
| `accounts` | Custom phone-primary `User` + `Address`, custom PyJWT auth (`accounts.auth.JWTAuthentication`), `PhoneEmailAuthBackend`, `OTPHandler` (`sms.ir` / console print) | `accounts/auth.py`, `accounts/utils.py`, `accounts/views.py` |
| `home` | `Cafe` and `Contact` singletons | `/api/v1/cafe/`, `/api/v1/contact/` |
| `products` | `Category`, `Product`, `Media` (read-only viewsets, filtering/search/ordering) | `/api/v1/products/`, `/api/v1/categories/` |
| `orders` | `Cart`, `CartItem` (nested router), `Order`, `OrderItem`, `Table`, `Status`, `Coupon`, `Reservation`, `Delivery` | `/api/v1/carts/`, `/api/v1/orders/`, `/api/v1/tables/`, `/api/v1/order-types/` |
| `actions` | `Like` and `Review` models (views/URLs not implemented yet — see Issue #4) | `actions/models.py` |

## Configuration & Local Fallbacks (`config/settings.py`)
- **Env file:** Loaded from `backend/.env` (gitignored; copy from `backend/.env.example`). Key vars: `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `ALGORITHM` (`HS256`), `AUTH_HEADER_NAME` (`Authorization`), `SUPERUSER_*`.
- **Storage (`STORAGES`):** Uses `storages.backends.s3.S3Storage` when `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_STORAGE_BUCKET_NAME` are all set; otherwise falls back to `FileSystemStorage` (`MEDIA_ROOT = backend/media`, served in `DEBUG`).
- **Cache (`CACHES`):** Uses `RedisCache` when `REDIS_DEFAULT_URL` or `REDIS_AUTH_URL` is set; otherwise falls back to `LocMemCache` (`default` and `auth` caches). `JWTHandler` and `OTPHandler` both store tokens/OTPs in `caches["auth"]`.

## Common Commands (run inside `backend/` with `.venv` active)
- Check: `python manage.py check`
- Migrations (note `*/migrations/*` is gitignored): `python manage.py makemigrations && python manage.py migrate`
- Seed sanitized demo data: `python manage.py loaddata fixture.json`
- Regenerate **safe** fixture only: `python manage.py dumpdata home products orders.Table orders.Status --indent 2 -o fixture.json`
- Tests: `python manage.py test`
- Security audit: `uvx pip-audit -r requirements.txt --no-deps --disable-pip`

## Known Gotchas (Tracked in Issue #1)
- `core/admin.py` references removed `created_by`/`updated_by` fields.
- `orders/views.py` `OrderPaymentView` does not filter by `user=request.user` yet.
- `orders/models.py` `Order.save()` assigns to read-only `@property total_price` when `discount > 0`.
- `products/views.py` `CategoryViewset` has `lookup_fields = "slug"` typo (should be `lookup_field`).
