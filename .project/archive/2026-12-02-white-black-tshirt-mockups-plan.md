# White & Black Studio T-Shirt Mockups Plan

> **GSD Loop Phase 2 Plan:** Add White & Black T-Shirt Front/Back studio mockups across Storefront Custom Studio (`apps/frontend`), local/seed catalog (`apps/backend/data/seed.json`), and Admin Customizer media resolver (`apps/admin`) so only White & Black T-shirt mockups are present initially until remaining garments/colors are uploaded in the Admin Panel.

---

## 1. Files & Assets

1. **Static Studio Assets (`apps/frontend/public/studio/`):** *(new)*
   - `tshirt-white-front.png`
   - `tshirt-white-back.png`
   - `tshirt-black-front.png`
   - `tshirt-black-back.png`
2. **`apps/frontend/src/components/studio/studioDefaults.ts`**
   - Set `FALLBACK_STUDIO_GARMENTS` T-Shirt & Oversized entries to **Black & White colors only** pointing to `/studio/tshirt-{black,white}-{front,back}.png` (no Grey/third color pre-seeded; Hoodie & Polo keep empty photos for Admin upload).
3. **`apps/frontend/src/pages/CustomizerPage.tsx`**
   - When a `tshirt`-style garment from the catalog has zero uploaded color photos (`withPhotos.length === 0`), populate White & Black T-shirt colors only with the `/studio/tshirt-{white,black}-{front,back}.png` mockups (leaving any garment with Admin-uploaded photos untouched so uploaded photos always win and E2E missing-back behavior stays preserved).
4. **`apps/admin/src/lib/api.ts`**
   - Ensure `resolveImageUrl` maps `/studio/...` paths to `${STOREFRONT_URL}/studio/...` so Admin Customizer previews bundled studio mockups properly across origins.
5. **`apps/backend/data/seed.json` & `apps/backend/data/store.json`**
   - Clean up stale `/real-fit-4.jpg` references and configure `oversized` and `tshirt` with Black & White `/studio/tshirt-{black,white}-{front,back}.png` mockups only (keeping `hoodie`/`polo` empty for Admin Panel upload).
