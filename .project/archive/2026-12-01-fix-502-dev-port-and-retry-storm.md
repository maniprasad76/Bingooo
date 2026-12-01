# Plan: Fix Dev Port Mismatch, Proxy 502 Errors, and Frontend Retry Storm

> **Phase 2 Plan** addressing repeated `502 (Bad Gateway)` errors on `/api/v1/cart` and `/api/v1/products`, local Vite dev proxy errors, and Vercel Speed Insights dev noise.

---

## Root Causes Identified
1. **Local backend port mismatch (`8080` vs `3000`):** `apps/backend/src/main.ts` defaulted `PORT` to `8080` even in non-production environments when no `.env` defined `PORT=3000`, whereas Vite (`apps/frontend/vite.config.ts`, `apps/admin/vite.config.ts`) proxies `/api` to `http://localhost:3000`. Every proxied request in local dev hit `ECONNREFUSED` and returned `502 Bad Gateway`.
2. **Unformatted Vite proxy errors (`502` HTML/empty):** Neither `apps/frontend/vite.config.ts` nor `apps/admin/vite.config.ts` handled `proxy.on('error')` or supported a `VITE_DEV_PROXY_TARGET` override.
3. **Unsafe `response.json()` + retry multiplication (`3 × 2 = 6` requests):**
   - `apps/frontend/src/lib/api/client.ts` called `await response.json()` before checking `response.ok` / valid JSON, turning gateway HTML/empty `502` responses into `SyntaxError` without `.status`.
   - `client.ts` retried `GET` 2 times (`3` attempts) *and* `apps/frontend/src/app/App.tsx` React Query retried once (`× 2`), generating `6` failing network requests per endpoint.
   - `timeoutMs` (`35000` ms) was shorter than Render free-tier cold boots (~65s).
4. **Dev SpeedInsights noise:** `<SpeedInsights />` rendered in local dev, emitting debug vitals console messages.

---

## Files to Modify
1. `apps/backend/src/main.ts` — Default `port` to `isProd ? 8080 : 3000` when `PORT` env var is unset (preserving `PORT=8080` in Docker/Render production).
2. `apps/frontend/vite.config.ts` — Support `VITE_DEV_PROXY_TARGET` (default `http://localhost:3000`) and return clean `503` JSON (`LOCAL_API_UNAVAILABLE`) on proxy connection error.
3. `apps/admin/vite.config.ts` — Same proxy target override and `503` JSON error handler for consistency.
4. `apps/frontend/src/lib/api/client.ts` — Parse text + safe JSON (`204`/non-JSON safe), produce `ApiError` with status/friendly message on `502`/`503`/`504`, use `70000` ms timeout on production storefronts (`30000` ms locally), and set `defaultRetries = 0` so React Query manages query retries cleanly without multiplying calls.
5. `apps/frontend/src/app/App.tsx` — Skip retries for `4xx` (`400`, `401`, `403`, `404`, `422`) and `LOCAL_API_UNAVAILABLE`; retry transient failures at most once; mount `<SpeedInsights />` only in production (`import.meta.env.PROD`).
6. `BRAIN.md` — Add changelog entry after verification & ship.

---

## Verification Criteria
- `npm run lint --workspace=@bingooo/frontend` passes with 0 warnings/errors.
- `npm run typecheck` passes with 0 errors across all workspaces.
- `npm run build:frontend` and `npm run build:api` succeed.
- Local backend boots on `http://0.0.0.0:3000` by default in dev and serves `200 OK` on `/api/v1/products?limit=6` and `/api/v1/cart`.
- Local Vite proxy returns `200 OK` when backend is up on `3000` and clean `503` JSON (`LOCAL_API_UNAVAILABLE`) when backend is down.
- Production frontend rebuilt & deployed to `https://www.bingooo.co.in`, returning `200 OK`.
