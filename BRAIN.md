# 🧠 Bingooo Knowledge Brain (`BRAIN.md`)
> **Persistent Architecture, Agent Memory & Engineering Runbook**  
> *Last Updated: October 10, 2026*

---

## 1. Project Overview & Mission

**Bingooo** is an atelier-grade streetwear e-commerce platform and custom apparel studio based in India.
- **Core Value Proposition**: Premium streetwear (240 GSM combed cotton tees, 380 GSM heavyweight fleece hoodies) paired with a real-time bespoke garment design customizer ("Wear What Defines You").
- **Target Channels**: Progressive Web App (PWA), Native Mobile (via Capacitor iOS/Android), and Web Storefront.

---

## 2. Monorepo Architecture

The repository is structured as a TypeScript monorepo:

```
bingooo/
├── apps/
│   ├── frontend/        # React 19 + Vite 8 + Tailwind CSS customer storefront & customizer
│   │   ├── src/pages/   # HomePage, ShopPage, ProductPage, CustomizerPage, CheckoutPage, etc.
│   │   ├── src/components/ # UI kit, Catalog, CartDrawer, Layout, SEO
│   │   ├── src/lib/     # API client, Native Capacitor bridge, SEO schemas, Preloaders
│   │   └── android/     # Capacitor 8 native Android shell
│   ├── backend/         # NestJS 10 REST API server
│   │   ├── src/common/  # Database store, In-memory O(1) hash indexes, Guards, Interceptors
│   │   ├── src/auth/    # Authentication, JWT, Password hashing
│   │   ├── src/products/# Product catalog & inventory
│   │   ├── src/cart/    # User & guest cart management
│   │   ├── src/checkout/# Multi-step checkout pipeline
│   │   ├── src/orders/  # Order processing & state machine
│   │   └── src/payments/# Razorpay, UPI & manual payment flows
│   └── admin/           # Vite 8 + React 19 back-office management dashboard (15 routes: 13 management pages + login/callback)
│       └── src/pages/   # OrdersPage, ProductEditorPage, DashboardPage, SettingsPage, etc.
├── packages/
│   ├── types/           # Shared TypeScript domain models, DTOs & interfaces
│   └── config/          # Shared tsconfig, tooling & lint standards
├── graphify-out/        # Graphify Knowledge Graph persistent memory
└── BRAIN.md             # This file: Single Source of Truth agent memory
```

---

## 3. Graphify Knowledge Graph Memory Layer

The project is indexed with **Graphify** (`graphifyy`), giving all AI assistants and developers structured, deterministic memory of the entire codebase.

### Graph Memory Stats:
- **Total Nodes**: 9,164+ symbols & concepts
- **Total Edges**: 12,824+ relational connections (calls, imports, inherits, references)
- **Communities**: 797 architectural clusters

### Core Memory Artifacts:
- [`graphify-out/graph.json`](file:///c:/Users/manip/Desktop/bingooo/graphify-out/graph.json): Raw graph data used for instant contextual querying.
- [`graphify-out/graph.html`](file:///c:/Users/manip/Desktop/bingooo/graphify-out/graph.html): Interactive visual dependency map (open directly in browser).
- [`graphify-out/GRAPH_REPORT.md`](file:///c:/Users/manip/Desktop/bingooo/graphify-out/GRAPH_REPORT.md): Audit report including God Nodes, hub communities, and integrity checks.

### Querying Graph Memory:
```bash
# Broad question exploration (BFS traversal)
python -m graphify query "<question>"

# Deep execution trace (DFS traversal)
python -m graphify query "Trace order creation from checkout to database" --dfs

# Find exact connection path between two modules
python -m graphify path "<NodeA>" "<NodeB>"

# Detailed symbol explanation
python -m graphify explain "<SymbolName>"

# Keep graph updated after making code changes (AST-only, zero API cost)
python -m graphify update .
```

---

## 4. Key Architectural Patterns & Invariants

### 1. Database & Indexing Layer (`apps/backend/src/common/database/`)
- **Store** ([`store.ts`](file:///c:/Users/manip/Desktop/bingooo/apps/backend/src/common/database/store.ts)): File-backed in-memory database serialized to disk (`data/store.json`).
- **O(1) Hash Indexes** ([`db-index.service.ts`](file:///c:/Users/manip/Desktop/bingooo/apps/backend/src/common/database/db-index.service.ts)): Fast lookup maps for products by id/slug, categories, collections, users, and orders.
- **Strict Decoupling Rule**: `store.ts` must **never** directly import or require `db-index.service.ts`. Instead, an observer pattern is used via `registerSaveHook(rebuildIndexes)` to eliminate circular dependencies.

### 2. Security & RBAC Guard Pipeline
- **Authentication**: Bearer JWT tokens validated via `AuthGuard`.
- **Role Permissions**: Controlled with `@Permissions(...)` decorator and enforced by `RolesGuard`.
- **Authoritative Server Pricing**: Cart line-item prices, discounts, all-inclusive pricing, and shipping rules are calculated exclusively on the backend.
- **Razorpay Verification**: HMAC SHA-256 webhook signatures verified with raw request payloads.

### 3. Frontend Aesthetics & Performance
- **Design Tokens**: Strict adherence to [design.md](file:///c:/Users/manip/Desktop/bingooo/design.md) (Warm cream `#F7EEDB`, charcoal `#171717`, signal red `#E6321C`, Manrope font).
- **Iconography**: Crisp Lucide React SVG icons throughout all user interfaces (no raw unicode emojis).
- **Haptic Feedback**: Mobile touch gestures trigger native vibration via `triggerHaptic()` from [`capacitorBridge.ts`](file:///c:/Users/manip/Desktop/bingooo/apps/frontend/src/lib/native/capacitorBridge.ts).
- **SEO & PWA**: Dynamic JSON-LD structured schemas (`Organization`, `Product`, `WebSite`, `LocalBusiness`), service worker offline caching, and PWA install prompts.

---

## 5. Development Runbook & Common Commands

| Task | Command | Directory / Scope |
|---|---|---|
| **Storefront Dev Server** | `npm run dev:web` | Root / `apps/frontend` (Port 5173) |
| **Admin Dev Server** | `npm run dev:admin` | Root / `apps/admin` (Port 5174) |
| **Backend API Server** | `npm run dev:api` | Root / `apps/backend` (Port 3000) |
| **Run Full Dev Suite** | `npm run dev:all` | Root (API + Storefront + Admin) |
| **Typecheck All Workspaces** | `npm run typecheck` | Root |
| **Build All Bundles** | `npm run build` | Root |
| **Android Sync / Open** | `npm run android:sync` / `npm run android:open` | Root |
| **Backend Security Suite** | `npm run test:security` | `apps/backend` |
| **Backend Checkout E2E** | `npm run test:checkout` | `apps/backend` |
| **Re-index Graph Memory** | `python -m graphify update .` | Project Root |

---

## 6. Changelog & Recent Decisions

- **2026-12-03: Interactive Touch & Mouse Draggable/Resizable Custom Studio Canvas**
  - Upgraded `apps/frontend/src/components/studio/GarmentStage.tsx` with `DraggableArtwork` supporting direct 1:1 mouse & finger drag (`PointerEvent`, `touch-action: none`), corner resize knob (`40%–180%`), two-finger pinch zoom, and click-outside preview deselection on both uploaded photos and the fallback studio frame.
  - Updated `apps/frontend/src/pages/CustomizerPage.tsx` with bidirectional Horizontal (`X`), Vertical (`Y`), and Size sliders, live canvas instructions, `designJson.artworks.offsetX` serialization, and an E2E drag assertion in `apps/frontend/e2e/storefront.e2e.mjs`.

- **2026-12-03: YouTube & WhatsApp +50 Coin Missions (`/game`) & Checkout UPI Brand Icons**
  - Added `youtube_subscribe` (`https://www.youtube.com/@bingooo_co_in?sub_confirmation=1`, channel `UCCaP5Fc1F8F6N2EfWNMS_JA`) and `whatsapp_community` (`https://chat.whatsapp.com/HRFrD7YPl8f1xdLvPXvDiQ`) one-time `+50` Coin rewards across `packages/types/src/rewards.ts`, `apps/backend/src/rewards/*`, `apps/frontend/src/lib/{rewards,social}.ts`, `apps/frontend/src/pages/GamePage.tsx`, and `apps/admin/src/pages/RewardsPage.tsx`.
  - Replaced plain-text UPI app badges in `apps/frontend/src/components/checkout/PaymentAppIcons.tsx` and `apps/frontend/src/pages/CheckoutPage.tsx` with custom crisp SVG brand emblems for PhonePe, Google Pay, Paytm, and Any UPI.

- **2026-12-03: Instagram Editorial Refresh, Minimal Hero Sale Ticker, Product Gallery & Wishlist Fix**
  - Replaced `apps/frontend/public/ig-{drop,fits,fleece,studio}.webp` with 4 new cropped WebP editorial images and wired `aspect-[4/5]` + `?v=2` framing in `HomePage.tsx`.
  - Added a minimal `#171717` right-to-left continuous marquee strip (`@keyframes marquee-rtl` in `styles/index.css`) directly beneath the Hero section with micro Lucide icons and reduced-motion support.
  - Fixed `ProductPage.tsx` single-image desktop layout (conditional `md:grid-cols-1` when `images.length <= 1` so main photos aren't crushed into the `84px` thumbnail column) plus a regression assertion in `e2e/storefront.e2e.mjs`, and fixed active `inWishlist` buttons in `ProductPage.tsx` and `ShopPage.tsx` to stay white with only `<Heart />` filled black.

- **2026-12-02: Typographic `BINGOOO®` Wordmark & Studio White/Black T-Shirt Mockups**
  - Replaced `/bingooo-logo.png` image wordmarks across Storefront (`Logo.tsx`, `Navbar.tsx`, `BrandPageLoader.tsx`, `CustomizerPage.tsx`, `WishlistPage.tsx`) and Admin Panel (`AdminLayout.tsx`, `LoginPage.tsx`) with crisp Manrope uppercase `BINGOOO®` typography.
  - Added transparent White & Black studio T-shirt mockup PNGs (`apps/frontend/public/studio/tshirt-{black,white}-{front,back}.png`), updated `studioDefaults.ts` / `CustomizerPage.tsx` / `seed.json` / `apps/admin/src/lib/api.ts`, and moved Rewards frontend types into `apps/frontend/src/lib/rewards.ts` for standalone Vercel builds.

- **2026-12-02: Storefront Cleanup, Spin Wheel & Rewards (`/game`), Checkout Sync & Admin Panel Integration**
  - Streamlined storefront navigation (`Shop`-only catalog links in `Navbar.tsx`), simplified `SmartSearchModal.tsx`, and trimmed Twitter/Email/WhatsApp group buttons from `SocialFab.tsx`.
  - Built full-stack **Spin Wheel & Coin Rewards** (`packages/types/src/rewards.ts`, `apps/backend/src/rewards/*`, `apps/frontend/src/pages/GamePage.tsx`): signup-unlocked Spin Wheel (`5% OFF: 60`, `Bad Luck: 50`, `10% OFF: 20`, `15% OFF: 10`, `Mystery Gift: 5`) with `+50` Signup/Order/Review/Follow/Referral coins, purchase-gated Daily Check-In (`+5`), `500 Coins → Free Customized T-Shirt` milestone (`FREETEE`), and Checkout confirmation in `CheckoutPage.tsx`.
  - Connected **Admin Panel ↔ Backend ↔ Frontend**: added `apps/admin/src/pages/RewardsPage.tsx` (`/rewards`) backed by persisted `db.rewards_config`, RBAC-protected `/rewards/admin/*` endpoints, aligned `CouponsPage.tsx`/`CouponsService` fields, and added order promo/spin code display in `OrdersPage.tsx`.

- **2026-12-01: Custom Studio Completion & Storybook Overhaul**
  - Generated 6 transparent studio garment PNGs (`apps/frontend/public/studio/{tshirt,hoodie,polo}-{front,back}.png`), upgraded `GarmentStage.tsx` with color-tinted mockup fallbacks whenever admin garment photos are missing, added vertical artwork positioning (`offsetY`), default style measurement charts, and a direct `Save & Request Quote` inquiry flow (`POST /customizations/requirements` + authenticated `POST /customizations`) in `CustomizerPage.tsx` under the Storybook `#F7EEDB` / `#FAF6EE` / `#0F3540` palette.
  - Also removed the Home `Shop by Category` card grid per user request (`HomePage.tsx`).

- **2026-12-01: Fix Dev Port Mismatch, Proxy 502 Handling, and API Retry Storm**
  - Updated `apps/backend/src/main.ts` to default to port `3000` in non-production environments (matching Vite `/api` proxies) while preserving `8080` in production, added clean `503` JSON `LOCAL_API_UNAVAILABLE` error handlers to `apps/frontend/vite.config.ts` and `apps/admin/vite.config.ts`, hardened `apps/frontend/src/lib/api/client.ts` against non-JSON gateway responses (`502`/`503`/`504`) and Render cold-start timeouts (`70s` in prod), eliminated `3 × 2` duplicate retries between `client.ts` and `apps/frontend/src/app/App.tsx`, and restricted `<SpeedInsights />` to production builds.

- **2026-12-01: Full-Storefront Storybook Editorial Completion**
  - Overhauled all remaining customer-facing storefront pages (`CartPage`, `CheckoutPage`, `TrackOrderPage`, `WishlistPage`, `OrderSuccessPage`, `AccountPage`, `OrderDetailPage`, `AddressesPage`, `LoginPage`, `SignupPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AuthCallbackPage`, `ProductPage`, `SearchPage`, `RecentlyViewedPage`, `NotFoundPage`, `FaqPage`, `SizeGuidePage`, `ArtworkGuidelinesPage`, `PoliciesPage`, `CancellationPolicyPage`, `PrivacyPolicyPage`, `ReturnsRefundsPage`, `ShippingPolicyPage`, `TermsPage`, `ContactPage`) and shared UI primitives (`Button`, `Card`, `Input`, `Badge`, `Drawer`, `Toast`, `Skeleton`, `EmptyState`, `Breadcrumbs`, `CartDrawer`, `MobileNav`, `SmartSearchModal`, `StickyMobileActionBar`, `ProductDeliveryTimeline`, `CommunityInvitePopup`, `OfflineBanner`, `SocialFab`, `GarmentStage`) to match the warm cream (`#F7EEDB`/`#FAF6EE`), deep ocean teal (`#0F3540`), rounded cards/pills, and `Kaushan Script` typography.

- **2026-12-01: Storybook Editorial Storefront Redesign**
  - Redesigned `apps/frontend` with painterly storybook meadow/sky artwork (`/art/*.jpg`), deep teal `#0F3540` accents, warm cream `#F7EEDB`, and `Kaushan Script` + `Manrope` typography; deployed live to `https://www.bingooo.co.in`.

- **2026-10-06: WhatsApp Cloud API & Email Order Confirmations**
  - Integrated Meta WhatsApp Cloud API and webhook fallback in `WhatsAppService` with named template support (`order_confirmed`).
  - Automated WhatsApp and Resend email order confirmations dispatched on payment capture; updated `OrderSuccessPage` with live parcel tracking timeline and luxury receipt.

- **2026-10-04: Audit Phase 3 — Platform Hygiene**
  - CI workflow (typecheck, build, prod audit, 5 backend suites) on every push; frontend/admin `typecheck` now checks real files — it immediately caught a `codTotal` reference left by the COD removal that had broken the production frontend build.
  - NestJS 10 → 11.2.7 (Express 5, patched multer/body-parser/lodash); production audit has no high advisories (remaining moderate js-yaml is Swagger-only, and Swagger is now off in production unless `ENABLE_SWAGGER=true`). `@capacitor/cli` aligned to 8.
  - RBAC vocabulary unified in `common/auth/permissions.ts`; ADMIN bypass removed (explicit grants), new `orders.read` / `returns.manage`, refunds moved to `POST /returns/:id/refund` (`refunds.manage`); stored roles auto-upgraded on boot; role edits now persist and reject unknown codes.
  - Report-only Content-Security-Policy on the Vercel frontend and admin.

- **2026-09-30: Admin-to-Frontend Catalog Sync, Media Resolution & Speed Insights**
  - Resolved `useProducts` array unwrap bug in frontend hook that prevented live catalog garments from loading.
  - Added missing `/api/(.*)` rewrite in `apps/admin/vercel.json` and production API fallback in `apps/admin/src/lib/api.ts`.
  - Normalized media upload and product enrichment URLs to eliminate broken `localhost:3000` URLs across all environments.
  - Integrated `@vercel/speed-insights` in `@bingooo/frontend` and `@bingooo/admin`.
- **2026-10-01: Cart Drawer Item Integrity & Image Accuracy Fix**
  - Resolved cart drawer and cart page displaying mismatching placeholder t-shirt images and fake swatch colors by enriching backend cart item payloads and persisting client-side product metadata.
- **2026-10-01: Audit Phase 2 — Durable Storage, Stock Integrity & Real Refunds**
  - All in-memory collections now persist to Supabase `app_records` (JSONB, migration `supabase/migrations/004_app_records.sql`) via `common/database/app-records.service.ts`: diffed write-through on `saveDb()`, retry with backoff, flush on shutdown, hydration awaited before serving (fatal if unreachable). Opt-in with `DATA_STORE=supabase` (set in `render.yaml`). Replaces the broken `supabase-sync.service.ts`.
  - `data/store.json` is no longer tracked; first boot loads the sanitized `data/seed.json` (catalog, roles, settings — no customer data).
  - Stock/coupons returned on cancellation, deletion of unshipped orders, and 30-minute unpaid-order expiry; late payments re-reserve stock or alert admins. Coupon date windows and optional `per_user_limit` enforced.
  - Real Razorpay refunds (`PaymentsService.issueRefund`, partial/full, `refunds.manage`) wired to `POST /payments/:id/refund` and the Returns "Refunded" status; refund webhooks reconcile totals; audit logs record the real admin and IP.
- **2026-10-01: Security Audit Phase 1 — Payment, RBAC & Identity Hardening**
  - Razorpay verify now binds the signature to its own payment record and the caller's order (closes ₹1-capture-any-order); create/verify require auth; webhook dedupes on `x-razorpay-event-id`, requires raw body, only moves forward.
  - `RolesGuard` denies by default when a route has no `@Permissions`; admin/backup/audit routes now declare `analytics.read`, `settings.manage`, `backups.manage`, `audit.read`; settings use an allow-listed DTO.
  - `AuthGuard`: super-admin only for confirmed Supabase emails in `ADMIN_EMAILS` (hardcoded list removed), no unverified email account-linking, suspended/deleted users rejected, password change/reset revokes older tokens.
  - Backup label path traversal fixed; staff roles validated (only SUPER_ADMIN grants ADMIN/SUPER_ADMIN, no default password); reviews/checkout/cart/returns bound to the authenticated owner; idempotency cache scoped per caller+route; email templates HTML-escaped; Vercel CORS allow-list enforced; `store.json` written atomically and never overwritten when corrupt.
  - `EmailModule` registered (transactional email was never wired); password reset now emails a hashed-at-rest token instead of logging it.
  - Frontend: `admin_origin` allow-listed before tokens are forwarded; service worker caches public catalog API only and caches are cleared on sign-out.
- **2026-10-01: Phase 3 Automated WhatsApp Order Confirmation & Live Tracking (Plan 3.2)**
  - Implemented `WhatsAppService` in `apps/backend/src/notifications/` with support for Meta Cloud API, webhooks, and simulated fallbacks.
  - Automatically triggers formatted WhatsApp notifications upon order placement (`OrdersService.createOrder`) and payment capture (`PaymentsService`).
  - Added dedicated instant WhatsApp confirmation card with live parcel tracking link on `OrderSuccessPage.tsx`.
- **2026-10-01: Phase 3 Real-Time 3D Garment Mockup Studio (Three.js)**
  - Built procedural Three.js 3D garment geometries (Oversized Boxy, Heavyweight Crewneck, Double-Layered Hoodie) with cotton weave bump mapping.
  - Implemented real-time dynamic texture projection for custom typography and artwork in `CustomizerPage.tsx`.
  - Added seamless 2D/3D studio toggle with 360° turntable orbit, view snapping, and studio lighting presets.
- **2026-09-28: Security Hardening, Auth Guard Fixes & Catalog Restoration**
  - Patched zero-day unauthenticated password reset vulnerability with cryptographically signed tokens.
  - Hardened backend `AuthGuard` to automatically grant `SUPER_ADMIN` grants to authorized admin Google OAuth logins.
  - Restored complete product catalog, variants, and fallback garments in `store.json` and `fallbackProducts.ts`.
  - Cleaned out dummy address defaults from `CheckoutPage.tsx` and locked down CORS to explicit production origins.
- **2026-09-17: Comprehensive UI/UX Iconography Refactor**

  - Standardized all UI components, badges, social blocks, and navigation elements on Lucide React vector icons.
- **2026-09-17: Atelier Command Console Admin Login & Redesigns**
  - Redesigned Admin Login, 404 Error page, and Size & Fit Guide with editorial brutalist architecture and interactive calculators.
- **2026-09-17: Mobile Navigation & Footer Accordions**
  - Upgraded mobile footers with collapsible touch dropdowns and bottom sticky action bars for conversion flow.
- **2026-09-17: Circular Dependency Elimination & Graphify Integration**
  - Decoupled `apps/backend/src/common/database/store.ts` from `db-index.service.ts` using the `registerSaveHook` subscription pattern.
  - Indexed 7,300+ symbols into persistent Graphify knowledge graph.
- **2026-10-03: Permanent Removal of Cash on Delivery (COD)**
  - Transitioned platform to 100% secure prepaid checkout (Razorpay UPI, Cards, NetBanking) with 5% instant discount, removing all COD and Partial COD paths from backend, admin, storefront, and shared types.
- **2026-10-05: Non-blocking Async Store Flushes, Test Catalog Fallbacks & Schema Migrations**
  - Converted `store.ts` to async coalesced disk flushes with `StoreShutdown` hook and graceful exit handlers.
  - Added self-contained test catalog fallbacks in `run-security-suite.ts` and `run-checkout-e2e.ts` for clean boots.
  - Formatted SQL migrations 005–008 for COD cleanup and placeholder demo product removal.
  - Enhanced customizer hoodie SVG styling and updated SEO copy/prerender schemas for prepaid operations.
- **2026-10-05: Universal Free Shipping Pan-India & Admin UI Refinements**
  - Standardized store policy to 100% universal free delivery across all orders; stripped redundant shipping fee/threshold calculators from checkout, cart, shipping services, and schemas.
  - Streamlined admin navigation by deprecating the unused Banners route and elevated admin table, badges, and view craftsmanship across admin pages.
- **2026-10-05: Admin Orders Visual Thumbnail Preview & Image Enrichment**
  - Replaced text-heavy Order Ref column in Admin Orders table with interactive product/customizer thumbnail previews, 3D/multi-item badges, and modal item previews with backend image enrichment.
- **2026-10-07: Restore Selected Garment Image Visibility in Checkout & Admin Orders**
  - Resolved missing cart images and NaN pricing in Checkout order summaries (`CheckoutPage.tsx`), improved image enrichment and normalized preview paths across backend orders and checkout services, and restored thumbnail image previews on Admin Orders page (`OrdersPage.tsx`).
- **2026-10-08: Layered GPU Wipe Transitions for Brand Intro (Zero-Hang / Silky Color Motion)**
  - Re-architected brand intro in `apps/frontend/index.html` with 5 stacked, full-bleed color layers (`#171717`, `#E6321C`, `#F7EEDB`, `#1E293B`, `#7F1D1D`). Replaced static pauses and muddy RGB color interpolation with pure GPU-composited slide-up wipes (`translate3d`, `cubic-bezier(0.16, 1, 0.3, 1)` with soft drop-shadow depth). Colors now glide in smoothly with continuous kinetic motion and zero JS thread contention.
- **2026-10-08: Accelerated Brand Intro Preloader Speed (3.1s → 1.25s)**
  - Accelerated multilingual brand intro preloader in `apps/frontend/index.html` from 3,100ms to 1,250ms (240ms per stage), with fast 50ms typography morphing and 1,200ms hairline progress interpolation for a punchy, rapid luxury flash opening.
- **2026-10-08: Side-by-Side Category Cards Layout on Mobile (`HomePage.tsx`)**
  - Updated the "SHOP BY CATEGORY" section on `HomePage.tsx` to display both Men's Wear and Women's Wear cards side-by-side (`grid-cols-2`) on mobile instead of stacked up and down (`grid-cols-1`), with horizontal image-and-text layout (`flex-row`) inside each card for parity with desktop.
- **2026-10-08: Plain Background with Full Color Transitions for Brand Intro Preloader**
  - Removed noisy architectural grid texture and murky radial ambient glow from `apps/frontend/index.html`; replaced with a clean, 100% plain solid background transitioning through 5 distinct full colors (`#171717` Charcoal Black, `#E6321C` Signal Red, `#F7EEDB` Warm Cream, `#1E293B` Cobalt Slate, `#7F1D1D` Crimson Bordeaux) with dynamic coordinated typography, badges, and progress styling.
- **2026-10-08: Custom Page Default Compared Price Updated to ₹1,499**
  - Updated default compared price (`compareAtPrice`) for the default oversized customizer garment from ₹1,299 to ₹1,499 across storefront, backend canonical defaults, and admin studio; added struck-through comparison and dynamic discount percentage badges to the Bauhaus sticky action bar and fit selection buttons on `/customize`.
- **2026-10-10: Atelier Customizer Image Pipeline & Admin-Driven Dynamic Garments**
  - Removed all fake mockup clipart, cartoon shirt icons, and "YOUR LINE HERE" / "BACK PRINT ARTWORK" text overlays from Customizer and Homepage; established Admin Panel Customizer Studio as the single authority for uploaded garment PNGs with transparent layer preservation, dynamic swatch rendering, and resilient PNG/WebP validation.
- **2026-10-10: Admin Panel Layout Overhaul & Responsive Viewport Engineering**
  - Overhauled Admin Panel navigation and view layout: implemented a permanent document-flow sidebar on desktop viewports (`lg+`) and a high-performance backdrop slide-out drawer on mobile/tablet devices (`<lg`). Eliminated table squishing, overlapping cards, and header clipping across all 15 back-office routes.
- **2026-10-10: Production Database Sanitization & Test Data Purge**
  - Purged 180+ automated bot users, 50 synthetic test orders, and duplicate demo products from `store.json`. Preserved real admin accounts (`admin@bingooo.in`, `basaprasaduu@gmail.com`), active promotional coupons (`BINGOOO10`, `WELCOME20`, `FREESHIP`), and official catalog streetwear apparel.
- **2026-10-10: End-to-End Dynamic Coupon Engine & Real-Time Checkout Recalculation**
  - Linked coupon management between Admin Panel, NestJS backend `CouponsService`, and Storefront checkout. Implemented real-time coupon validation, instant discount deduction, error messaging for invalid codes, and synchronized backend order pricing verification.
- **2026-10-10: Shiprocket Logistics Integration, 4×6 Thermal Label Generator, Orders CSV Export & Fit Advisor Modal**
  - Integrated Shiprocket API v2 with JWT token caching, courier serviceability checks, adhoc shipment creation, 1-click AWB assignment, live tracking, and status webhook ingestion (with seamless sandbox simulation fallback).
  - Built 4×6" (100×150mm) thermal shipping label generator with pure SVG Code-128 barcode, consignee/consignor routing blocks, and print CSS layout.
  - Added single-click Orders & Sales CSV export in Admin Panel (`OrdersPage.tsx`) covering customer, financial, item, and tracking dimensions.
  - Implemented interactive "Find Your Fit" Size Recommendation Advisor Modal (`SizeAdvisorModal.tsx`) with height/weight sliders, drape preference selection, and single-click size application across Product and Customizer pages.
- **2026-10-10: Comprehensive Full-Stack E2E Real-Time User Audit (219 Automated Tests Passed)**
  - Executed and validated 219 automated end-to-end tests across 100% of Storefront pages (11 main routes + 11 legal/policy pages), 100% of Admin Console operations (13 management views), and NestJS backend APIs (Security, Checkout, Admin, Media, Durability, Studio).
  - Hardened SizeAdvisorModal with keyboard accessibility (Escape key handler), resolved nested semantic tags, and added defensive response unpacking in Admin ReviewsPage. Zero TypeScript errors and zero runtime exceptions.
- **2026-10-11: Production Launch Audit & Checklist Hardening**
  - Seeded ready-to-wear catalog pieces across all 4 core apparel categories (T-Shirts, Hoodies, Shirts, Bottoms) with full variant matrices (XS–XXL, stock counts, SKUs, and pricing).
  - Normalized Bottoms category shortcut (`/category/bottoms`) with automatic redirect from legacy `/category/jeans`.
  - Upgraded ShopPage empty state to luxury customer availability notice with direct WhatsApp concierge trigger.
  - Enabled gender collection tag matching for `/shop?category=men` and `/shop?category=women`.
  - Injected asynchronous Google Analytics 4 tracking tag (`G-N5EGTHS9SG`) into `index.html`.
  - Verified 100% test passing across `npm run typecheck`, security test suite (42 tests), and checkout E2E tests (10 tests).
- **2026-10-13: Google My Business (GMB) & Comprehensive SEO Optimization**
  - Upgraded Google Business Profile and Local SEO infrastructure: enriched Schema.org JSON-LD (`ClothingStore`, `MensClothingStore`, `LocalBusiness`) with exact geo coordinates (18.2969, 83.8968), canonical Google Maps store search link, area served, and opening hours specification across `schema.ts`, `catalog-seo.mjs`, `prerender-seo.mjs`, and `index.html`.
  - Overhauled `ContactPage.tsx` with an interactive Google Maps embed, "Get Directions" navigation launcher, "Review Us on Google" CTA, "Copy NAP" clipboard action, in-store fabric rail features, and physical atelier visit specs (Landmark: 7 Roads Junction).
  - Added sitewide Flagship Atelier NAP citation bar to `Footer.tsx` providing consistent local search authority signals on every indexed page. Zero typecheck errors across all workspaces.
- **2026-10-18: Dual-Sided (Front & Back) Artwork Studio Upload & Interactive Prompts**
  - Upgraded customizer studio (`CustomizerPage.tsx`) from a single-tab dropzone to dedicated Front Side (`Center` vs `Left Chest`) and Back Side artwork upload cards.
  - Implemented automatic camera/mockup flipping between `FRONT` and `BACK` on interaction and live preview synchronization.
  - Added proactive Bauhaus Studio Checkpoint prompt modal when users request a quote with only one side configured, offering an intuitive 1-click option to add back/front graphics or proceed with single-sided print.
  - Synchronized WhatsApp quotation generator to detail both Front and Back artwork files and specs accurately.
- **2026-11-14: Verified Google Business Place & Physical Atelier Address Migration**
  - Updated store Google Maps to official verified Google Place (`https://maps.app.goo.gl/8YoG4Y6FKkXBRnsLA`, Place ID: `0x3a3c158cda5fbc2f:0xe895790baf3b9e14`, coordinates `18.2961104, 83.8690273`).
  - Standardized physical flagship address across the platform: `Bypass Junction, near Jalsa Restaurant, Simhadwaram, Gujarathipeta, Srikakulam, Andhra Pradesh 532410`.
  - Made the Footer atelier citation bar address directly clickable to Google Maps with hover underline micro-interactions.
- **2026-10-27: Complete Removal of Cash on Delivery (COD) & Partial COD (100% Prepaid Only)**
  - Transitioned the entire checkout and order pipeline exclusively to 100% secure prepaid architecture (Razorpay UPI, Cards, NetBanking); eliminated all COD payment selectors, residue calculations, and custom-item COD restrictions from backend, frontend, admin, shared types, thermal print labels, and SEO meta tags.
- **2026-12-02: Minimal Monochrome UI/UX Redesign, Official Outline Logo & Submark Icons, and Full-Bleed Editorial Hero**
  - Redesigned Storefront (`apps/frontend`) and Admin Console (`apps/admin`) into a clean `#FFFFFF` / `#F3F3F3` / `#171717` minimal design system (`Manrope` + `IBM Plex Mono`), integrated the outlined `BINGOOO®` logo and circular submark across UI/favicons/PWA, removed all legacy stock photos and `"Men's Wear"` / old tagline references, and launched the full-bleed Hero with in-image CTAs, Instagram lookbook cards, and social proof strip.


