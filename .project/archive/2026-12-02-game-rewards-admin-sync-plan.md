# Bingooo Full-Stack Admin ↔ Backend ↔ Frontend Connection Plan

> **GSD Loop Phase 2 Plan:** Wire Admin Panel (`apps/admin`), Backend (`apps/backend`), and Storefront (`apps/frontend`) end-to-end across Spin Wheel / Rewards configuration, Coupon field synchronization, Order discount visibility, and Customer coin adjustments.

---

## 1. Identified Gaps & Connections

1. **Live Rewards & Spin Wheel Admin Console (`Admin ↔ Backend ↔ Frontend`):**
   - Persist `rewards_config` in `store.ts` (`db.rewards_config`) so Admin updates apply instantly across Frontend `/game` and `/checkout`.
   - Expose RBAC-protected Admin endpoints in `RewardsController` (`@Permissions('coupons.manage')`):
     - `GET /rewards/admin/overview` — Live config, stats (wallets, coins, spins, free tees claimed), customer reward accounts, recent transactions.
     - `PUT /rewards/admin/config` — Update wheel slice weights/labels, spin cost, signup coins, order bonus coins, referral/review/follow/check-in/profile coins, purchase-gate toggle on daily check-in, and 500-coin Free Customized T-Shirt threshold/cap.
     - `POST /rewards/admin/adjust-coins` — Credit or debit customer coin balance with audit transaction.
   - Add **Game & Rewards** (`/rewards`) page and sidebar link in `apps/admin`.

2. **Coupons Schema Alignment (`apps/admin/src/pages/CouponsPage.tsx` ↔ `apps/backend/src/coupons/coupons.service.ts`):**
   - Align `CouponsPage` to backend schema (`usage_count`, `usage_limit`, `ends_at`, `reward_source`, `reward_label`) and map create payloads properly (`minOrderValue`, `usageLimit`) in both `CouponsPage.tsx` and `CouponsService.create`.

3. **Order Coupon & Spin Discount Visibility (`apps/admin/src/pages/OrdersPage.tsx`):**
   - Display `coupon_code`, `discount`, and `prepaid_discount` inside Order Inspector Payment Ledger so Admin sees Spin Wheel & reward vouchers confirmed on Frontend `/checkout`.

---

## 2. Files to Change

1. `packages/types/src/rewards.ts` — Export `RewardsConfig`, `RewardWheelSliceConfig`, `AdminRewardAccountSummary`, `AdminRewardsOverview`.
2. `apps/backend/src/common/database/store.ts` — Add `rewards_config: undefined as any` singleton.
3. `apps/backend/src/coupons/coupons.service.ts` — Accept both camelCase & snake_case (`minOrderValue ?? min_order_value`, `usageLimit ?? max_uses`).
4. `apps/backend/src/rewards/dto/rewards.dto.ts` — Add `UpdateRewardsConfigDto` & `AdjustCoinsDto`.
5. `apps/backend/src/rewards/rewards.service.ts` — Use dynamic `getRewardsConfig()` across all public/user/order reward flows + implement `updateRewardsConfig`, `getAdminOverview`, and `adjustCoinsAdmin`.
6. `apps/backend/src/rewards/rewards.controller.ts` — Add Admin routes (`GET /rewards/admin/overview`, `PUT /rewards/admin/config`, `POST /rewards/admin/adjust-coins`).
7. `apps/admin/src/pages/RewardsPage.tsx` *(new)* — Full Admin Spin Wheel & Coin Rules manager + Member Coin Wallets + Coin Adjust modal + Activity feed.
8. `apps/admin/src/app/router.tsx` & `apps/admin/src/components/AdminLayout.tsx` — Register `/rewards` and sidebar item.
9. `apps/admin/src/pages/CouponsPage.tsx` — Fix field bindings (`usage_count`, `usage_limit`, `ends_at`, source tags, create payload).
10. `apps/admin/src/pages/OrdersPage.tsx` — Surface `coupon_code` & voucher discount breakdown in Payment Ledger.
