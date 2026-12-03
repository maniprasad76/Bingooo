# Plan: Keep Wishlist Button Container Clean White and Fill Only the Heart Icon Black

## Root Cause
- In `apps/frontend/src/pages/ProductPage.tsx` (top action row + bottom CTA row) and `apps/frontend/src/pages/ShopPage.tsx` (product card heart badge), when `inWishlist` is `true`, the button container applied `bg-[#111111] border-[#111111]` while `<Heart />` also had `fill-[#111111] text-[#111111]`, rendering a solid black square/circle box with the heart invisible inside it.

## Files to Modify
1. `apps/frontend/src/pages/ProductPage.tsx`:
   - Keep both wishlist buttons (`w-9 h-9` meta row button and `w-[50px] h-[50px]` action row button) on `bg-white text-[#111111]` with `border-[#111111]` when `inWishlist` is `true` (and `border-[#E5E5E5] hover:border-[#111111]` when false), so only `<Heart />` fills `#111111`.
2. `apps/frontend/src/pages/ShopPage.tsx`:
   - Keep the card wishlist button on `bg-white/95 text-[#111111]` with `border-[#111111]` when `inWishlist` is `true`, so only `<Heart />` fills `#111111`.

## Verification
- `npm run lint -w apps/frontend`
- `npm run typecheck`
- `npm run build -w apps/frontend`
- `npm run test:e2e -w apps/frontend`
- Playwright visual & computed-style check on `/product/heavy-tee` when wishlisted confirming button background remains white (`rgb(255, 255, 255)`) while `<Heart>` fill is `#111111` (`rgb(17, 17, 17)`).
