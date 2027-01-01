# Git, GitHub & Security Workflow

## Repository & Issue-Driven Flow
- **Branch model:** Create one short-lived branch per phase/issue directly off `main`, make small focused commits per checklist item, open a PR with `Closes #<number>`, and merge back to `main`.

### Active Phase Issues
| Issue | Scope | Suggested Branch |
|---|---|---|
| `#1` | Core Bugs & Security Hardening | `fix/phase-1-bugs-security` |
| `#2` | Product Detail & Checkout/Payment UX | `feat/phase-2-product-checkout` |
| `#3` | User Profile, Addresses & Auth Flows | `feat/phase-3-profile-auth` |
| `#4` | Likes, Reviews, Coupons & Reservations | `feat/phase-4-engagement` |
| `#5` | Tests, Docker, CI & Docs | `chore/phase-5-tests-devops` |

## Commit Convention
Use Conventional Commits with `<type>(<area>): <summary>` (and an optional blank-line-separated bulleted body for multi-part changes):
- **Types:** `feat`, `fix`, `chore`, `docs`, `refactor`, `test`
- **Area:** e.g. `backend:orders`, `frontend:profile`, `backend:env`, `repo`, `ci`
- **Multi-item example:**
  ```text
  feat(frontend:admin): add product stock controls

  - Add inline stock editor to product table
  - Validate non-negative stock values before submit
  ```

## GitHub CLI (`gh`) Helpers
- List issues: `gh issue list`
- View issue: `gh issue view <number>`
- Create PR: `gh pr create --base main --fill`

## Secret & Data Hygiene Checklist (Before Every Commit)
- Verify `git status` does **not** include `.env`, `db.sqlite3`, `.venv/`, `media/`, or `node_modules/`.
- Stage files explicitly (`git add <paths>`) rather than blind `git add -A`.
- Never run plain `manage.py dumpdata > fixture.json`; always restrict models to `home products orders.Table orders.Status` and use placeholder contact info.
- Never commit pre-signed cloud URLs containing `AWSAccessKeyId` or `Signature`.
