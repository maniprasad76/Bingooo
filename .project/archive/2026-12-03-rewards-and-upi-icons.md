# Plan: Replace Text Payment Badges with Crisp Vector Brand Icons (PhonePe, Google Pay, Paytm, UPI)

## Confirmed Scope
- Replace placeholder text-only `<span/>` badges in `apps/frontend/src/components/checkout/PaymentAppIcons.tsx` with authentic, crisp inline SVG brand marks:
  1. `PhonePeIcon`: Signature `#5F259F` purple circle with clean white `पे` vector emblem.
  2. `GooglePayIcon` (`GPayIcon`): Crisp white rounded badge featuring the 4-color Google `G` emblem (`#4285F4`, `#34A853`, `#FBBC05`, `#EA4335`).
  3. `PaytmIcon`: Clean white rounded badge featuring two-tone `Pay` (`#002970`) + `tm` (`#00BAF2`) wordmark with `#00BAF2` / `#002970` accent underline.
  4. `UpiBadgeIcon` (`UpiIcon`): Clean white rounded badge with iconic NPCI double chevrons (`#F47920` orange & `#0E8A42` green) and crisp `UPI` typography.
- Update `CheckoutPage.tsx` icon sizing (`w-8 h-8`) so all 4 payment emblems render crisply inside the UPI selection cards.

## Files to Modify
1. `apps/frontend/src/components/checkout/PaymentAppIcons.tsx`
2. `apps/frontend/src/pages/CheckoutPage.tsx`

## Verification
- `npm run lint -w apps/frontend` (0 errors, 0 warnings)
- `npm run typecheck` (0 errors)
- `npm run build -w apps/frontend`
- `npm run test:e2e -w apps/frontend`
- Playwright headless visual screenshot of `/checkout` UPI payment selector (`1440×900` desktop & `375×812` mobile) inspected visually.
