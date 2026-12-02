# Bingooo Monochrome Minimal UI/UX Redesign Plan

> **Goal:** Transform the entire Bingooo platform (`apps/frontend` + `apps/admin`) into a crisp, minimal **100% Monochrome (White, Black & Grey)** storefront and operations console — removing all decorative/stock photos, script fonts, warm-cream/teal/red accents, and visual clutter while preserving every e-commerce, custom studio, SEO, and admin feature.

---

## 1. Confirmed Scope & Design Direction (Phase 1 Decisions)

- **Scope:** Both Customer Storefront (`apps/frontend`) and Admin Panel (`apps/admin`).
- **Color Palette (100% Monochrome — zero red `#E6321C`, cream `#F7EEDB`, beige `#EDE0CC`, or teal `#0F3540`):**
  - **Primary Canvas:** Pure White `#FFFFFF`
  - **Secondary Surfaces / Inputs / Subtle Cards:** Off-White `#FAFAFA` / Cool Mist `#F5F5F5`
  - **Hairline Borders & Dividers:** `#E5E5E5` (default), `#D4D4D4` (hover/emphasis)
  - **Primary Ink / CTAs / Active Controls:** Deep Black `#111111` (hover `#262626`)
  - **Body Text:** Dark Charcoal `#262626`
  - **Muted / Meta Text:** Neutral Grey `#737373` (light grey `#A3A3A3` on dark `#111111` sections)
  - **Monochrome Feedback States:** High-contrast outlined badges & subtle grey pills (`#111111` filled for primary/confirmed, `#F5F5F5` border `#D4D4D4` for secondary/neutral, dark `#111111` outlines for alerts)
- **Typography (Pure Editorial Sans + Monospace Specs):**
  - Remove `Kaushan Script` (`font-script`) everywhere — both from `index.html`, Tailwind config, CSS variables, and all JSX components.
  - Display & UI Headings: **Manrope** (`400`–`800`), tight tracking (`-0.025em` to `-0.04em`), clean hierarchy (`text-4xl/5xl` display, `text-2xl/3xl` section titles, concise subtitles).
  - Specs / GSM / SKUs / Labels: **IBM Plex Mono** (`400`–`600`), crisp uppercase tracking (`tracking-[0.14em]`).
- **Imagery Rules:**
  - Remove **all** decorative, banner, background, lookbook, and stock template photos (`/art/*`, `/studio/*`, `/img/v1/*` banners/lookbooks, `/footer-banner.jpg`, `/home-hero.jpg`, `/about-atelier.jpg`, `/custom-studio.jpg`, etc.).
  - Render **real database product images** uploaded by Admin in product cards / product detail gallery cleanly; when none exist, render a minimal monochrome typographic frame (`ProductPlaceholder` on `#F5F5F5` with `B.` & specs).
  - In **Custom Studio (`GarmentStage.tsx`)**, remove stock garment cutouts (`/studio/*.png`) and replace the fallback stage with a clean minimal architectural frame (`1px solid #D4D4D4`, view/garment/color indicator, alignment crosshairs, and active print-area bounding boxes framing the customer's uploaded artwork cleanly). Admin-uploaded garment photos still display cleanly if explicitly configured.
  - Replace raster PNG social & payment icons with crisp minimal inline monochrome SVG icons / badges.

---

## 2. File-by-File Implementation Plan

### A. Design Tokens, Fonts & Build/SEO Shell
1. `apps/frontend/tailwind.config.js` & `apps/frontend/src/styles/index.css`
   - Update CSS custom properties (`--color-paper: #FFFFFF`, `--color-surface: #FAFAFA`, `--color-muted: #737373`, `--color-border: #E5E5E5`, `--color-ink: #111111`), remove `--font-script` / `Kaushan Script`, convert `.btn`, `.btn-black`, `.badge`, `.card`, scrollbars, and focus-visible rings to crisp `#111111` / `#FFFFFF` / `#E5E5E5`.
2. `apps/frontend/index.html` & `apps/frontend/scripts/prerender-seo.mjs` & `apps/frontend/src/lib/hero-image.mjs`
   - Remove `Kaushan Script` font `<link>` and `<link rel="preload" as="image">` tags for removed `/art/hero-meadow.jpg` and `about-atelier` photos.
   - Update `<noscript>` and `#seo-prerender` inline styles from cream/red (`#F7EEDB`/`#E6321C`) to pure monochrome (`#FFFFFF`/`#111111`/`#666666`).
3. `apps/admin/tailwind.config.js` & `apps/admin/src/styles/index.css` & `apps/admin/index.html`
   - Update admin tokens from `#F7EEDB`/`#EDE0CC`/`#E6321C` and heavy Bauhaus offset shadows to crisp minimal `#FFFFFF` / `#FAFAFA` / `#111111` / `#E5E5E5` surfaces, hairline `1px` borders, clean `6px` radii, and `#111111` focus rings.

### B. Core Chrome, UI Primitives & Icons (`apps/frontend/src/components/`)
4. `components/ui/Logo.tsx` & `components/ui/BrandPageLoader.tsx`
   - Pure monochrome wordmark (`Bingooo.`) with zero red dot, typographic `B.` badge (removing `IMAGES.submark` raster image), clean `#FFFFFF` loader with `#111111` thin progress bar.
5. `components/ui/ProductPlaceholder.tsx` & `components/ui/Button.tsx` & `components/ui/Badge.tsx` & `components/ui/Card.tsx` & `components/ui/Input.tsx` & `components/ui/Drawer.tsx` & `components/ui/Toast.tsx` & `components/ui/Skeleton.tsx`
   - Clean `#FFFFFF` / `#F5F5F5` / `#E5E5E5` / `#111111` surfaces and states across all shared primitives.
6. `components/ui/SocialIcons.tsx` & `components/checkout/PaymentAppIcons.tsx` & `components/ui/SocialFab.tsx`
   - Replace raster `<Picture image={IMAGES.*}>` PNG icons with crisp monochrome inline SVGs (`WhatsApp`, `Instagram`, `YouTube`, `X`, `Email`) and clean monochrome SVG/typographic UPI badges (`UPI`, `PhonePe`, `GPay`, `Paytm`).
   - Restyle `SocialFab` to `#111111` trigger button + crisp white `#E5E5E5`-bordered speed dial buttons.
7. `components/layout/Navbar.tsx`, `components/layout/MobileNav.tsx`, `components/layout/Footer.tsx`
   - **Navbar:** `#111111` monochrome announcement bar + crisp `#FFFFFF` sticky header with `#E5E5E5` border, `#111111` wordmark and active underline, `#737373` muted hover links, clean drawer.
   - **MobileNav:** Crisp `#FFFFFF/95` pill/bar with `#E5E5E5` border and `#111111` active icon/dot indicator.
   - **Footer:** Clean `#111111` dark monochrome (or `#FAFAFA` light surface paired with dark sub-bar — `#111111` surface with `#1A1A1A` / `#262626` borders + crisp white/grey type keeps a clear anchor without any art image), remove `/art/footer-meadow.jpg`, clean `Manrope` headings (`Get Updates` without script font), white bordered newsletter inputs, crisp white `SIGN UP` CTA, and `#0A0A0A` bottom legal bar with mobile clearance.
8. `components/common/` (`ScrollProgressBar.tsx`, `CommunityInvitePopup.tsx`, `EmptyState.tsx`, `Breadcrumbs.tsx`, `OfflineBanner.tsx`, `GlobalErrorBoundary.tsx`, `RouteErrorBoundary.tsx`, `RouteFallback.tsx`)
   - Monochrome `#111111` progress bar, `#FFFFFF`/`#E5E5E5` modals and empty states with clean Lucide icons and no `font-script` or `#0F3540`/`#E6321C`.
9. `components/cart/CartDrawer.tsx`, `components/catalog/*` (`ProductCard.tsx`, `QuickViewModal.tsx`, `SizeAdvisorModal.tsx`), `components/product/*` (`ProductDeliveryTimeline.tsx`, `ProductReviews.tsx`, `StickyMobileActionBar.tsx`), `components/search/SmartSearchModal.tsx`
   - Clean monochrome cards, swatches, modal sheets, review stars (`#111111`), sticky mobile buy bar, and search command palette.
10. `components/studio/GarmentStage.tsx` & `components/studio/studioDefaults.ts` & `pages/CustomizerPage.tsx`
    - Remove `STUDIO_MOCKUP_BY_STYLE` (`/studio/*.png`) fallback images.
    - When `photoUrl` is empty, render a minimal monochrome typographic garment frame (`data-studio-stage="placeholder"`) showing garment style/color chip/front-or-back spec, clean measurement grid hairlines, and interactive print zones (`Front`, `Left Chest`, `Back`) with customer artwork rendered live.
    - Replace `#F7EEDB` / `#0F3540` / `#E6321C` / `font-script` styling throughout `CustomizerPage.tsx` with clean white/grey/black controls.

### C. Storefront Pages (`apps/frontend/src/pages/`)
11. `HomePage.tsx`
    - **Section 1 (Hero):** Pure typographic minimalist hero on `#FFFFFF` / subtle `#FAFAFA` band with generous whitespace, bold `Manrope` headline (`Wear What Defines You.`), factual subtitle (`240–280 GSM Heavyweight Cotton · Custom Studio`), and two crisp monochrome pills/CTAs (`Shop Collection` in `#111111` solid, `Open Custom Studio` outline). Zero background photo.
    - **Section 2 (Featured Collection):** Clean 2/3/4-col minimal grid showing live Admin products (or clean typographic placeholder empty state if catalog empty), zero colorful shadows.
    - **Section 3 (Brand Standards / About Strip):** Clean 3-column minimal typographic grid (`01 · 240–280 GSM Cotton`, `02 · Custom Studio DTF`, `03 · Srikakulam Atelier`) + `Read Our Story ->` link. Zero `/art/story-ridge.jpg`.
    - **Section 4 (Custom Studio Callout):** Clean `#F5F5F5` card framed with `1px solid #E5E5E5` (`Custom Atelier Studio · Starting ₹699`) and `#111111` `Launch Studio` button. Zero `/art/promo-sky.jpg`.
    - Remove `COMMUNITY_FITS` lookbook stock photos (`realFit1..6`) and lightbox completely so zero stock images appear on the storefront.
12. Catalog, Product & Transactional Pages:
    - `ShopPage.tsx` (remove `/art/promo-sky.jpg` banner, clean typographic header + filters + grid)
    - `ProductPage.tsx`, `CartPage.tsx`, `CheckoutPage.tsx`, `OrderSuccessPage.tsx`, `OrderDetailPage.tsx`, `TrackOrderPage.tsx`, `SearchPage.tsx` (remove `IMAGES.hero` / `IMAGES.customStudio`), `WishlistPage.tsx` (remove `IMAGES.wishlistBagHeart` / `IMAGES.emptyWishlistArt`), `RecentlyViewedPage.tsx`
13. Editorial, Auth & Policy Pages (remove all `IMAGES.*` & `/art/*` images, `font-script`, `#F7EEDB`, `#0F3540`, `#E6321C`):
    - `AboutPage.tsx`, `ContactPage.tsx`, `FaqPage.tsx`, `SizeGuidePage.tsx`, `ShippingPolicyPage.tsx`, `ReturnsRefundsPage.tsx`, `CancellationPolicyPage.tsx`, `PrivacyPolicyPage.tsx`, `TermsPage.tsx`, `PoliciesPage.tsx`, `ArtworkGuidelinesPage.tsx`, `AccountPage.tsx`, `AddressesPage.tsx`, `LoginPage.tsx`, `SignupPage.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `NotFoundPage.tsx`.
14. Asset Cleanup (`apps/frontend/public/` & `apps/frontend/src/lib/images.ts`):
    - Simplify `src/lib/images.ts` (remove unused decorative image entries) and delete unused decorative/stock files under `public/art/`, `public/studio/`, `public/img/v1/` (decorative photos & PNGs), and root `public/*.jpg` / `*.webp` banners while keeping essential app/PWA metadata assets (`favicon*`, `brand-logo*`, `app-icon*`, `apple-touch-icon*`, `icon-*`, `fonts/v1/*`, `manifest.webmanifest`, `robots.txt`, `sw.js`).

### D. Admin Console (`apps/admin/src/`)
15. `components/AdminLayout.tsx`, `components/PrintAreaPreview.tsx`, `components/Toast.tsx`, and all Admin pages (`LoginPage.tsx`, `DashboardPage.tsx`, `ProductsPage.tsx`, `ProductEditorPage.tsx`, `CategoriesPage.tsx`, `InventoryPage.tsx`, `OrdersPage.tsx`, `CustomersPage.tsx`, `ReviewsPage.tsx`, `ReturnsPage.tsx`, `CouponsPage.tsx`, `SettingsPage.tsx`, `CustomizerStudioPage.tsx`):
    - Replace `/custom-studio.jpg` (Admin Login) & `/submark.png` (Sidebar) with crisp minimal monochrome typography.
    - Replace all `#F7EEDB`, `#EDE0CC`, `#DDD3C5`, `#0F3540`, `#E6321C` tokens/classes with `#FFFFFF`, `#FAFAFA`, `#F5F5F5`, `#E5E5E5`, `#737373`, `#111111`.

### E. Verification & Tests (Phase 4)
16. Update `apps/frontend/e2e/storefront.e2e.mjs` assertions for the new typographic Custom Studio fallback (no `/studio/*.png` `<img>` when photo is absent; clean placeholder frame instead).
17. Run:
    - `npm run lint` / `oxlint` across workspaces
    - `npm run typecheck` across all workspaces
    - `npm run build` (`frontend`, `admin`, `backend`)
    - `npm run test:e2e -w apps/frontend`
    - Playwright visual & style audit across Storefront (desktop `1440x900` + mobile `375x812`, checking zero `<img>` pointing to removed stock paths, zero horizontal overflow, crisp monochrome contrast) and Admin (`Login`, `Dashboard` UI screenshots).

---

## 3. Risks & Notes
- **Breaking E2E Mocked Expectations:** `storefront.e2e.mjs` currently checks for fallback mockup `<img>` when `backImageUrl` is empty — we will update those E2E checks cleanly alongside `GarmentStage.tsx`.
- **Pre-existing Admin Product Uploads / Customer Artwork:** Real product images uploaded in the Admin database and customer artwork inside Custom Studio will remain fully supported cleanly inside `#F5F5F5` / `#FFFFFF` frames with `object-contain` / `object-cover`, while stock/decorative photos are stripped cleanly.
- **PWA / Browser Icons:** Keeping `favicon*`, `apple-touch-icon*`, `manifest.webmanifest`, `icon-*`, `brand-logo*` intact prevents 404s in browser tabs & SEO schemas while leaving visible UI purely monochrome typography.


---

## 5. Phase Update: Remove "Men's Wear" Typography + Integrate Official Sub-Logo

1. **Image Assets (`apps/frontend/public/` & `apps/admin/public/`):**
   - Crop `M E N ' S   W E A R` row out of `/bingooo-logo.png` (preserve exact `BINGOOO®` rows `0..165` + trim) so only `BINGOOO®` with its red 4-point star remains.
   - Generate crisp `/bingooo-submark.png` (`512x512` transparent PNG, trimmed & square-centered) from uploaded sub-logo (`media_1796190893294_d11be2aa.png`).
   - Replace ALL old `#F9EEDC` favicons & PWA/Apple icons in both `apps/frontend/public/` and `apps/admin/public/`: `brand-logo.svg`, `favicon.svg`, `favicon.ico` (16/32/48), `brand-logo-16.png`, `brand-logo-32.png`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (`180x180`), `icon-192.png`, `icon-512.png`, `brand-logo.png`, `favicon.png`, `app-icon.png`, `app-icon-white.png` using a crisp white circular/rounded-square backing + the sub-logo.
2. **Sub-Logo UI Placements:**
   - `apps/frontend/src/components/ui/Logo.tsx`: Render `/bingooo-submark.png` for `icon`, `icon-white`, and `submark` variants; set default `alt="Bingooo"`.
   - `apps/frontend/src/components/ui/BrandPageLoader.tsx`: Replace `B.` box with `/bingooo-submark.png`.
   - `apps/frontend/src/components/layout/Footer.tsx`: Render `/bingooo-submark.png` in the top circular CTA badge.
   - `apps/admin/src/components/AdminLayout.tsx`: Render `/bingooo-submark.png` in the collapsed sidebar icon slot.
   - `apps/frontend/index.html` & `apps/admin/index.html`: Bump favicon query params (`?v=2026.4` / `?v=3`) so browsers bypass old cached icons immediately.
3. **Remove "Men's Wear" / "Menswear" Typography Everywhere:**
   - Clean all copy, `<SEO>` metadata, `alt` text, `manifest.webmanifest`, `index.html`, `catalog-seo.mjs`, `schema.ts`, `prerender-seo.mjs`, `social.ts`, `SocialFab.tsx`, `HomePage.tsx`, `AboutPage.tsx`, `ContactPage.tsx`, `WishlistPage.tsx`, `AccountPage.tsx`, `CartPage.tsx`, `FaqPage.tsx`, `ProductPage.tsx`, `RecentlyViewedPage.tsx`, `SearchPage.tsx`, `SignupPage.tsx`, `CancellationPolicyPage.tsx`, `ReturnsRefundsPage.tsx`, `ShippingPolicyPage.tsx`, `Navbar.tsx`, `recentlyViewed.ts`, `apps/admin/src/components/AdminLayout.tsx`, `apps/admin/src/pages/LoginPage.tsx` (replacing `"Menswear"` / `"Men's Wear"` with `"Streetwear"` / `"Apparel"` / `"Essentials"` / `"Bingooo"`).
