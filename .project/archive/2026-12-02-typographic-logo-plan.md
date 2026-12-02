# Typographic Wordmark Plan

> **GSD Loop Phase 2 Plan:** Replace `/bingooo-logo.png` image wordmarks across Storefront and Admin Panel with pure Manrope typographic `BINGOOO®` wordmarks.

## Files to Update
1. `apps/frontend/src/components/ui/Logo.tsx` — Render wordmark variants purely in Manrope typography (`BINGOOO®`, zero `<img>` wordmark; keep `icon`/`submark` variants intact).
2. `apps/frontend/src/components/layout/Navbar.tsx` — Render `<Logo variant="dark" size="md" />` instead of `/bingooo-logo.png`.
3. `apps/frontend/src/components/ui/BrandPageLoader.tsx` — Render `<Logo variant="dark" size="sm" />`.
4. `apps/frontend/src/pages/CustomizerPage.tsx` — Render `<Logo variant="dark" size="xs" />` in Studio canvas header.
5. `apps/frontend/src/pages/WishlistPage.tsx` — Render `<Logo variant="dark" size="md" />`.
6. `apps/admin/src/components/AdminLayout.tsx` — Render typographic `BINGOOO®` wordmark in sidebar header.
7. `apps/admin/src/pages/LoginPage.tsx` — Render typographic `BINGOOO®` wordmark on desktop & mobile login headers.
