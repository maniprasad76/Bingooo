// ─────────────────────────────────────────────────────────
// Spin Wheel, Coins, Referrals & Rewards Types
// ─────────────────────────────────────────────────────────

export type WheelSliceId =
  | 'discount_5'
  | 'discount_10'
  | 'discount_15'
  | 'mystery_gift'
  | 'better_luck'
  | 'bad_luck';

export interface WheelSlice {
  id: WheelSliceId;
  index: number;
  label: string;
  shortLabel: string;
  description: string;
  isWin: boolean;
}

export type RewardTaskId =
  | 'google_review'
  | 'instagram_follow'
  | 'youtube_subscribe'
  | 'whatsapp_community'
  | 'daily_checkin'
  | 'complete_profile';

export type RewardRedeemOptionId =
  | 'redeem_flat_100'
  | 'redeem_pct_10'
  | 'redeem_pct_15'
  | 'redeem_free_custom_tshirt';

export interface RewardCouponSummary {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  label: string;
  source: 'spin' | 'redeem' | 'mystery' | 'free_tshirt';
  expiresAt: string;
  used: boolean;
  createdAt: string;
}

export interface RewardTransaction {
  id: string;
  type: 'welcome' | 'spin_cost' | 'spin_bonus' | 'task' | 'referral' | 'redeem' | 'order';
  delta: number;
  label: string;
  createdAt: string;
}

export interface RewardTaskStatus {
  id: RewardTaskId;
  title: string;
  description: string;
  coins: number;
  claimed: boolean;
  canClaim: boolean;
  requiresPurchase?: boolean;
  actionUrl?: string;
}

export interface RewardRedeemOption {
  id: RewardRedeemOptionId;
  title: string;
  subtitle: string;
  coinCost: number;
  type: 'percentage' | 'fixed';
  value: number;
}

export interface RewardLastSpinSummary {
  sliceId: WheelSliceId;
  label: string;
  isWin: boolean;
  couponCode: string | null;
  bonusCoinsAwarded: number;
  message: string;
  spunAt: string;
}

export interface RewardsProfile {
  userId: string;
  coins: number;
  spinCost: number;
  hasPurchased: boolean;
  completedOrderCount: number;
  freeTshirtThreshold: number;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  totalSpins: number;
  lastSpin: RewardLastSpinSummary | null;
  slices: WheelSlice[];
  tasks: RewardTaskStatus[];
  redeemOptions: RewardRedeemOption[];
  coupons: RewardCouponSummary[];
  transactions: RewardTransaction[];
}

export interface SpinResult {
  slice: WheelSlice;
  coinsRemaining: number;
  bonusCoinsAwarded: number;
  coupon: RewardCouponSummary | null;
  message: string;
}

export interface RewardWheelSliceConfig extends WheelSlice {
  weight: number;
}

export interface RewardsConfig {
  spinCost: number;
  welcomeCoins: number;
  orderRewardCoins: number;
  referralRewardCoins: number;
  freeTshirtThreshold: number;
  freeTshirtValue: number;
  reviewCoins: number;
  followCoins: number;
  youtubeCoins?: number;
  whatsappCoins?: number;
  dailyCheckinCoins: number;
  dailyCheckinRequiresPurchase: boolean;
  profileCoins: number;
  slices: RewardWheelSliceConfig[];
  updatedAt: string;
}

export interface AdminRewardAccountSummary {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  coins: number;
  referralCode: string;
  referralCount: number;
  totalSpins: number;
  completedOrderCount: number;
  lastSpin: RewardLastSpinSummary | null;
  activeCouponsCount: number;
  updatedAt: string;
}

export interface AdminRewardsOverview {
  config: RewardsConfig;
  stats: {
    totalWallets: number;
    totalCoinsInCirculation: number;
    totalSpins: number;
    totalOrdersRewarded: number;
    totalFreeTshirtsClaimed: number;
    totalActiveRewardCoupons: number;
  };
  accounts: AdminRewardAccountSummary[];
  recentTransactions: Array<RewardTransaction & { userId: string; userName: string }>;
}
