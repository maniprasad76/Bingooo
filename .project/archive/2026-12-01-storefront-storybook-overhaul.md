# Milestone Plan: Full Storefront Storybook Editorial Overhaul (All Remaining Pages & Shared UI)

> **Phase 2 Plan** following user confirmation ("do for all pages").
> Applies the deep ocean-teal `#0F3540`, warm cream `#F7EEDB` / `#FAF6EE`, soft sand border `#DDD3C5`, charcoal `#171717`, Bingooo red `#E6321C`, rounded card geometry (`rounded-xl` / `rounded-2xl` / `rounded-full`), and `Kaushan Script` + `Manrope` typography consistently across every remaining storefront page and shared UI component.

---

## Target Tokens & Conventions
- **Surfaces:** Cream `#F7EEDB` / `#FAF6EE`, soft card `#FFFFFF`, borders `#DDD3C5` (`border` rather than `border-2 border-[#171717]`), soft elevation (`shadow-sm` / `shadow-md` instead of hard pixel offset `shadow-[Npx_Npx_0px_#171717]`).
- **Primary Actions:** Deep Ocean Teal `bg-[#0F3540] hover:bg-[#0B2831] text-white rounded-full` (and Bingooo red `bg-[#E6321C]` for key conversion/badge accents where appropriate).
- **Display Headings:** `font-script text-[#0F3540]` (title-case natural flow, removing forced all-caps + tight negative tracking `-0.07em` on display titles).
- **Invariants:** Preserve all form handlers, API calls, validation schemas, Razorpay/UPI flows, accessibility attributes, `triggerHaptic()`, Lucide SVG icons, and existing props/exports. Do not invent coupon codes or alter business logic.

---

## Wave 1: Shared UI Primitives & Global Overlays
1. `apps/frontend/src/components/ui/Button.tsx` — Rounded-full / rounded-xl buttons; `primary` (`#0F3540` teal pill), `secondary` (white + `#DDD3C5`), `outline` (`#0F3540` border), `danger` (`#E6321C`); soft shadows.
2. `apps/frontend/src/components/ui/Card.tsx` — `rounded-2xl border border-[#DDD3C5] bg-white shadow-sm`, subtle hover lift.
3. `apps/frontend/src/components/ui/Input.tsx` — `rounded-xl border border-[#DDD3C5]`, `#0F3540` focus ring/border, clean labels.
4. `apps/frontend/src/components/ui/Badge.tsx` — `rounded-full` pills (`default`: `#0F3540`, `accent`: `#E6321C`, `outline`: `#DDD3C5`).
5. `apps/frontend/src/components/ui/Drawer.tsx` — `#FAF6EE` drawer surface, `#DDD3C5` border, `#0F3540` script title + rounded close button.
6. `apps/frontend/src/components/ui/Toast.tsx` — `rounded-2xl border border-[#DDD3C5]` soft floating toasts without hard black box shadows.
7. `apps/frontend/src/components/ui/SocialFab.tsx` — Rounded pill speed dial + `#0F3540` main trigger button.
8. `apps/frontend/src/components/common/Breadcrumbs.tsx` — Soft cream pill current crumb (`border-[#DDD3C5] rounded-full`).
9. `apps/frontend/src/components/common/EmptyState.tsx` — Rounded warm illustration icon badge, `font-script` title, teal pill CTA, rounded suggestion cards.
10. `apps/frontend/src/components/common/CommunityInvitePopup.tsx` — `rounded-2xl border border-[#DDD3C5] shadow-xl` with `#0F3540` banner & teal/green pill CTA.
11. `apps/frontend/src/components/common/OfflineBanner.tsx` — `#0F3540` banner bar.
12. `apps/frontend/src/components/cart/CartDrawer.tsx` — `#FAF6EE` drawer, `#0F3540` badge/checkout pill button, rounded product thumbnails, `font-script` header.
13. `apps/frontend/src/components/layout/MobileNav.tsx` — `#0F3540/95` floating capsule bar with `#E6321C` badge.
14. `apps/frontend/src/components/product/StickyMobileActionBar.tsx` — `#FAF6EE` border-t `#DDD3C5` rounded bottom bar with `#0F3540` primary CTA.
15. `apps/frontend/src/components/product/ProductDeliveryTimeline.tsx` & `apps/frontend/src/components/search/SmartSearchModal.tsx` & `apps/frontend/src/components/studio/GarmentStage.tsx` — Replace remaining `bg-[#171717]` / `border-2 border-[#171717]` with `#0F3540`, `#DDD3C5`, and rounded containers.

---

## Wave 2: Cart, Checkout, Tracking, Wishlist & Account
16. `apps/frontend/src/pages/CartPage.tsx`
17. `apps/frontend/src/pages/CheckoutPage.tsx`
18. `apps/frontend/src/pages/OrderSuccessPage.tsx`
19. `apps/frontend/src/pages/TrackOrderPage.tsx`
20. `apps/frontend/src/pages/WishlistPage.tsx`
21. `apps/frontend/src/pages/AccountPage.tsx`
22. `apps/frontend/src/pages/OrderDetailPage.tsx`
23. `apps/frontend/src/pages/AddressesPage.tsx`

---

## Wave 3: Auth Flows
24. `apps/frontend/src/pages/LoginPage.tsx`
25. `apps/frontend/src/pages/SignupPage.tsx`
26. `apps/frontend/src/pages/ForgotPasswordPage.tsx`
27. `apps/frontend/src/pages/ResetPasswordPage.tsx`
28. `apps/frontend/src/pages/AuthCallbackPage.tsx`

---

## Wave 4: Product, Search, Recently Viewed, Guides, Policies & Polish
29. `apps/frontend/src/pages/ProductPage.tsx`
30. `apps/frontend/src/pages/SearchPage.tsx`
31. `apps/frontend/src/pages/RecentlyViewedPage.tsx`
32. `apps/frontend/src/pages/FaqPage.tsx`
33. `apps/frontend/src/pages/SizeGuidePage.tsx`
34. `apps/frontend/src/pages/ArtworkGuidelinesPage.tsx`
35. `apps/frontend/src/pages/NotFoundPage.tsx`
36. `apps/frontend/src/pages/PoliciesPage.tsx`
37. `apps/frontend/src/pages/CancellationPolicyPage.tsx`
38. `apps/frontend/src/pages/PrivacyPolicyPage.tsx`
39. `apps/frontend/src/pages/ReturnsRefundsPage.tsx`
40. `apps/frontend/src/pages/ShippingPolicyPage.tsx`
41. `apps/frontend/src/pages/TermsPage.tsx`
42. `apps/frontend/src/pages/ContactPage.tsx` (remaining lower map/form section `#171717` / sharp boxes)

---

## Verification & Ship Criteria
- Zero brutalist `shadow-[Npx_Npx_0px_...]` or `border-2 border-[#171717]` boxes left in storefront pages/components.
- `npm run lint --workspace=@bingooo/frontend` passes with 0 warnings, 0 errors.
- `npm run typecheck` passes with 0 errors across all workspaces.
- `npm run build:frontend` passes cleanly.
- Deploy via `npx vercel deploy --prod --yes` + `npx vercel promote <dpl_id> --yes`, and verify `200 OK` on `https://www.bingooo.co.in` and routes.
- Update `BRAIN.md` changelog.
