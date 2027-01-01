# Frontend Guide (`frontend/`)

## Stack & Version Guardrails
- **Core:** React 18, TypeScript 5.8, Vite 8 (`@vitejs/plugin-react` v6).
- **UI:** Chakra UI v2 (`@chakra-ui/react@^2`, `@chakra-ui/icons@^2`), Emotion 11, Framer Motion 11, `react-icons`, `react-slick`, `react-infinite-scroll-component`.
- **Data & State:** TanStack React Query v4 (`@tanstack/react-query@^4`), Axios, Zustand v4, React Router v7 (`react-router-dom@^7`), React Hook Form v7 + `@hookform/resolvers` + Zod v4.
- **Stay compatible:** Do **not** major-upgrade Chakra UI (v2 → v3), React (18 → 19), or React Query (v4 → v5) without an explicit migration plan—those require broad UI/hook rewrites.

## Source Map (`frontend/src/`)
| Folder | Responsibility |
|---|---|
| `pages/` | Route views (`LandingPage`, `Layout`, `ErrorPage`, `auth/*`, `product/*`, `order/*`, `profile/*`) |
| `components/` | Reusable UI & forms (`NavBar`, `ProductGrid`, `ProductCard`, `OrderPreview`, `LoginForm`, `Register*Form`, etc.) |
| `hooks/` | React Query hooks grouped by domain (`auth/`, `order/`, `product/`, `profile/`, `usePagination.ts`) |
| `services/` | Axios clients: `apiClient.ts` (public), `privateAPI.ts` & `privateAPIHook.ts` (JWT Bearer + 401 refresh), `privateAPIClient.ts` |
| `store/` | Zustand stores (`authStore`, `cartStore`, `orderStore`, `paymentStore`, `productStore`, `registerStore`); auth & cart persist in `localStorage` (`userInfo`, `cart`) |
| `entities/` | TypeScript interfaces matching camelCase API responses |
| `data/` | Legacy fallback mock objects (`cafe.ts`, `categories.ts`, `products.ts`) — keep free of signed URLs |
| `routes.tsx`, `theme.ts`, `main.tsx` | Router tree, Chakra dark/light theme, root providers |

## API & Media Conventions
- Backend renders/parses **camelCase** JSON (`accessToken`, `refreshToken`, `unitPrice`, `productId`, `orderItems`).
- `vite.config.ts` proxies `/media` → `http://127.0.0.1:8000` so relative Django `FileSystemStorage` media URLs load in dev without CORS/404 issues.
- Public & private API base URL is currently `http://127.0.0.1:8000/api/v1` (moving to `import.meta.env.VITE_API_URL` is tracked in Issue #1).

## Commands (run inside `frontend/`)
- Dev server: `npm run dev` (`http://localhost:5173`)
- Typecheck + production build: `npm run build` (`tsc && vite build`)
- Security audit: `npm audit`

## Known Gotchas (Tracked in Issues #1–#4)
- `services/privateAPIHook.ts` attaches Axios interceptors to a shared `axiosInstance` inside a hook without cleanup (Issue #1).
- `ProfileAddressesPage`, `ProfileFavoriteProductsPage`, and `ProfileReviewsPage` are stubs; `ProductDetailPage` and `OrderPayment` cancel/payment flows are incomplete (Issues #2–#4).
