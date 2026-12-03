import { randomBytes, randomInt } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import type {
  AdminRewardAccountSummary,
  AdminRewardsOverview,
  RewardCouponSummary,
  RewardLastSpinSummary,
  RewardRedeemOption,
  RewardRedeemOptionId,
  RewardsConfig,
  RewardsProfile,
  RewardTaskId,
  RewardTaskStatus,
  RewardTransaction,
  RewardWheelSliceConfig,
  SpinResult,
  WheelSliceId,
} from '@bingooo/types';
import { db, saveDb } from '../common/database/store';
import type { UpdateRewardsConfigDto } from './dto/rewards.dto';

const SPIN_COST = 50;
const WELCOME_COINS = 50;
const REFERRAL_REWARD_COINS = 50;
const ORDER_REWARD_COINS = 50;
const FREE_TSHIRT_THRESHOLD = 500;
const COUPON_TTL_DAYS = 7;
const DAILY_CHECKIN_MS = 24 * 60 * 60 * 1000;
const GOOGLE_REVIEW_URL = 'https://maps.app.goo.gl/8YoG4Y6FKkXBRnsLA';
const INSTAGRAM_URL = 'https://www.instagram.com/bingooo.co.in';
const YOUTUBE_URL = 'https://www.youtube.com/@bingooo_co_in?sub_confirmation=1';
const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/HRFrD7YPl8f1xdLvPXvDiQ';

export const WHEEL_SLICES: Array<RewardWheelSliceConfig> = [
  {
    id: 'discount_5',
    index: 0,
    label: '5% OFF',
    shortLabel: '5% OFF',
    description: 'Single-use 5% discount voucher valid across the store.',
    isWin: true,
    weight: 60,
  },
  {
    id: 'bad_luck',
    index: 1,
    label: 'Bad Luck',
    shortLabel: 'BAD LUCK',
    description: 'No prize this round — try your luck on the next spin.',
    isWin: false,
    weight: 50,
  },
  {
    id: 'discount_10',
    index: 2,
    label: '10% OFF',
    shortLabel: '10% OFF',
    description: 'Single-use 10% discount voucher valid across the store.',
    isWin: true,
    weight: 20,
  },
  {
    id: 'mystery_gift',
    index: 3,
    label: 'Mystery Gift',
    shortLabel: 'MYSTERY',
    description: 'Reveals either a ₹150 OFF voucher or +100 Bonus Coins.',
    isWin: true,
    weight: 5,
  },
  {
    id: 'discount_15',
    index: 4,
    label: '15% OFF',
    shortLabel: '15% OFF',
    description: 'Rare 15% discount voucher valid across all garments.',
    isWin: true,
    weight: 10,
  },
];

const REDEEM_OPTIONS: RewardRedeemOption[] = [
  {
    id: 'redeem_free_custom_tshirt',
    title: 'Free Customized T-Shirt',
    subtitle: '500 Coin Milestone · Valid on 1 Custom Studio Tee',
    coinCost: FREE_TSHIRT_THRESHOLD,
    type: 'fixed',
    value: 799,
  },
  {
    id: 'redeem_flat_100',
    title: '₹100 Instant Voucher',
    subtitle: 'Min order ₹799 · Valid 7 days',
    coinCost: 100,
    type: 'fixed',
    value: 100,
  },
  {
    id: 'redeem_pct_10',
    title: '10% OFF Store Coupon',
    subtitle: 'Valid on apparel & custom studio',
    coinCost: 200,
    type: 'percentage',
    value: 10,
  },
  {
    id: 'redeem_pct_15',
    title: '15% OFF Archive Pass',
    subtitle: 'Valid on apparel & custom studio',
    coinCost: 300,
    type: 'percentage',
    value: 15,
  },
];

const TASK_CONFIG: Record<
  RewardTaskId,
  { title: string; description: string; coins: number; requiresPurchase?: boolean; actionUrl?: string }
> = {
  google_review: {
    title: 'Leave a Google Review',
    description: 'Rate Bingooo Atelier on Google Maps and earn +50 coins once.',
    coins: 50,
    actionUrl: GOOGLE_REVIEW_URL,
  },
  instagram_follow: {
    title: 'Follow @bingooo.co.in',
    description: 'Follow our Instagram drop updates and claim +50 coins once.',
    coins: 50,
    actionUrl: INSTAGRAM_URL,
  },
  youtube_subscribe: {
    title: 'Subscribe on YouTube',
    description: 'Subscribe to @bingooo_co_in on YouTube and earn +50 coins once.',
    coins: 50,
    actionUrl: YOUTUBE_URL,
  },
  whatsapp_community: {
    title: 'Join WhatsApp Community',
    description: 'Join our WhatsApp community for drops and claim +50 coins once.',
    coins: 50,
    actionUrl: WHATSAPP_COMMUNITY_URL,
  },
  daily_checkin: {
    title: 'Daily Check-In',
    description: 'Collect +5 bonus coins every 24h after placing at least 1 store order.',
    coins: 5,
    requiresPurchase: true,
  },
  complete_profile: {
    title: 'Complete Store Profile',
    description: 'Verify your name and phone details in your account.',
    coins: 25,
  },
};

interface StoredRewardAccount {
  id: string;
  user_id: string;
  coins: number;
  referral_code: string;
  referred_by: string | null;
  referral_count: number;
  total_spins: number;
  last_spin?: RewardLastSpinSummary | null;
  claimed_tasks: Partial<Record<RewardTaskId, string>>;
  rewarded_order_ids: string[];
  created_at: string;
  updated_at: string;
}

@Injectable()
export class RewardsService {
  private ensureCollections(): void {
    if (!Array.isArray(db.reward_accounts)) db.reward_accounts = [];
    if (!Array.isArray(db.reward_transactions)) db.reward_transactions = [];
    if (!Array.isArray(db.coupons)) db.coupons = [];
    if (!Array.isArray(db.coupon_redemptions)) db.coupon_redemptions = [];
    if (!Array.isArray(db.orders)) db.orders = [];
  }

  private getEligibleOrders(userId: string) {
    const excluded = new Set(['cancelled', 'refunded', 'pending_payment', 'failed', 'expired']);
    const paidOrConfirmed = new Set(['processing', 'shipped', 'delivered', 'completed', 'confirmed']);
    return db.orders.filter((o) => {
      if (o.user_id !== userId) return false;
      const status = String(o.status || '').toLowerCase();
      if (excluded.has(status)) return false;
      return o.payment_status === 'captured' || paidOrConfirmed.has(status);
    });
  }

  private resolveCustomTshirtPrice(): number {
    const garments = Array.isArray((db.customizer_config as any)?.garments)
      ? ((db.customizer_config as any).garments as any[])
      : [];
    const activeTee = garments.find(
      (g) => g?.isActive && (g?.style === 'tshirt' || /t-?shirt/i.test(String(g?.name || ''))),
    );
    const price = Number(activeTee?.price);
    const configuredFloor = Number((db.rewards_config as any)?.freeTshirtValue) || 799;
    return Number.isFinite(price) && price > 0 ? Math.max(price, configuredFloor) : configuredFloor;
  }

  private getDefaultConfig(): RewardsConfig {
    return {
      spinCost: SPIN_COST,
      welcomeCoins: WELCOME_COINS,
      orderRewardCoins: ORDER_REWARD_COINS,
      referralRewardCoins: REFERRAL_REWARD_COINS,
      freeTshirtThreshold: FREE_TSHIRT_THRESHOLD,
      freeTshirtValue: 799,
      reviewCoins: TASK_CONFIG.google_review.coins,
      followCoins: TASK_CONFIG.instagram_follow.coins,
      youtubeCoins: TASK_CONFIG.youtube_subscribe.coins,
      whatsappCoins: TASK_CONFIG.whatsapp_community.coins,
      dailyCheckinCoins: TASK_CONFIG.daily_checkin.coins,
      dailyCheckinRequiresPurchase: Boolean(TASK_CONFIG.daily_checkin.requiresPurchase),
      profileCoins: TASK_CONFIG.complete_profile.coins,
      slices: WHEEL_SLICES.map((s) => ({ ...s })),
      updatedAt: new Date().toISOString(),
    };
  }

  getRewardsConfig(): RewardsConfig {
    this.ensureCollections();
    const defaults = this.getDefaultConfig();
    const stored = db.rewards_config as Partial<RewardsConfig> | null;
    if (!stored || typeof stored !== 'object') {
      return defaults;
    }

    const sliceMap = new Map(
      Array.isArray(stored.slices) ? stored.slices.map((s) => [s.id, s]) : [],
    );

    const slices: RewardWheelSliceConfig[] = defaults.slices.map((def, idx) => {
      const override = sliceMap.get(def.id);
      const rawWeight = Number(override?.weight);
      return {
        ...def,
        index: idx,
        label: override?.label?.trim() || def.label,
        shortLabel: override?.shortLabel?.trim() || def.shortLabel,
        description: override?.description?.trim() || def.description,
        weight: Number.isFinite(rawWeight) && rawWeight >= 0 ? Math.round(rawWeight) : def.weight,
      };
    });

    const numOr = (val: unknown, fallback: number, min = 0) => {
      const n = Number(val);
      return Number.isFinite(n) && n >= min ? Math.round(n) : fallback;
    };

    return {
      spinCost: numOr(stored.spinCost, defaults.spinCost, 1),
      welcomeCoins: numOr(stored.welcomeCoins, defaults.welcomeCoins, 0),
      orderRewardCoins: numOr(stored.orderRewardCoins, defaults.orderRewardCoins, 0),
      referralRewardCoins: numOr(stored.referralRewardCoins, defaults.referralRewardCoins, 0),
      freeTshirtThreshold: numOr(stored.freeTshirtThreshold, defaults.freeTshirtThreshold, 50),
      freeTshirtValue: numOr(stored.freeTshirtValue, defaults.freeTshirtValue, 100),
      reviewCoins: numOr(stored.reviewCoins, defaults.reviewCoins, 0),
      followCoins: numOr(stored.followCoins, defaults.followCoins, 0),
      youtubeCoins: numOr(stored.youtubeCoins, defaults.youtubeCoins ?? 50, 0),
      whatsappCoins: numOr(stored.whatsappCoins, defaults.whatsappCoins ?? 50, 0),
      dailyCheckinCoins: numOr(stored.dailyCheckinCoins, defaults.dailyCheckinCoins, 0),
      dailyCheckinRequiresPurchase:
        typeof stored.dailyCheckinRequiresPurchase === 'boolean'
          ? stored.dailyCheckinRequiresPurchase
          : defaults.dailyCheckinRequiresPurchase,
      profileCoins: numOr(stored.profileCoins, defaults.profileCoins, 0),
      slices,
      updatedAt: stored.updatedAt || defaults.updatedAt,
    };
  }

  updateRewardsConfig(dto: UpdateRewardsConfigDto): RewardsConfig {
    this.ensureCollections();
    const current = this.getRewardsConfig();
    const incomingMap = new Map(dto.slices.map((s) => [s.id, s]));

    const slices: RewardWheelSliceConfig[] = current.slices.map((cur, idx) => {
      const inc = incomingMap.get(cur.id);
      return {
        ...cur,
        index: idx,
        label: inc?.label?.trim() || cur.label,
        shortLabel: inc?.shortLabel?.trim() || cur.shortLabel,
        description: inc?.description?.trim() || cur.description,
        weight: inc ? Math.max(0, Math.round(inc.weight)) : cur.weight,
      };
    });

    const totalWeight = slices.reduce((sum, s) => sum + s.weight, 0);
    if (totalWeight <= 0) {
      throw new BadRequestException({
        code: 'INVALID_WHEEL_WEIGHTS',
        message: 'At least one Spin Wheel outcome must have weight greater than 0.',
      });
    }

    const updated: RewardsConfig = {
      spinCost: dto.spinCost,
      welcomeCoins: dto.welcomeCoins,
      orderRewardCoins: dto.orderRewardCoins,
      referralRewardCoins: dto.referralRewardCoins,
      freeTshirtThreshold: dto.freeTshirtThreshold,
      freeTshirtValue: dto.freeTshirtValue,
      reviewCoins: dto.reviewCoins,
      followCoins: dto.followCoins,
      youtubeCoins: dto.youtubeCoins ?? current.youtubeCoins ?? 50,
      whatsappCoins: dto.whatsappCoins ?? current.whatsappCoins ?? 50,
      dailyCheckinCoins: dto.dailyCheckinCoins,
      dailyCheckinRequiresPurchase: dto.dailyCheckinRequiresPurchase,
      profileCoins: dto.profileCoins,
      slices,
      updatedAt: new Date().toISOString(),
    };

    db.rewards_config = updated;
    saveDb();
    return updated;
  }

  private generateUniqueReferralCode(): string {
    for (let i = 0; i < 12; i++) {
      const candidate = `BNG-${randomBytes(3).toString('hex').toUpperCase()}`;
      if (!db.reward_accounts.some((a) => a.referral_code === candidate)) {
        return candidate;
      }
    }
    return `BNG-${uuidv4().slice(0, 6).toUpperCase()}`;
  }

  private syncOrderRewards(account: StoredRewardAccount): number {
    const eligible = this.getEligibleOrders(account.user_id);
    if (!Array.isArray(account.rewarded_order_ids)) {
      account.rewarded_order_ids = [];
    }
    const orderCoins = this.getRewardsConfig().orderRewardCoins;

    let credited = 0;
    for (const order of eligible) {
      if (!account.rewarded_order_ids.includes(order.id)) {
        account.rewarded_order_ids.push(order.id);
        if (orderCoins > 0) {
          account.coins += orderCoins;
          this.recordTransaction(
            account.user_id,
            'order',
            orderCoins,
            `Order ${order.order_number || order.id.slice(0, 8)} Reward`,
          );
        }
        credited += 1;
      }
    }

    if (credited > 0) {
      account.updated_at = new Date().toISOString();
      saveDb();
    }

    return eligible.length;
  }

  private getOrCreateAccount(userId: string): StoredRewardAccount {
    this.ensureCollections();
    let account: StoredRewardAccount | undefined = db.reward_accounts.find(
      (a) => a.user_id === userId,
    );
    if (!account) {
      const cfg = this.getRewardsConfig();
      const now = new Date().toISOString();
      account = {
        id: uuidv4(),
        user_id: userId,
        coins: cfg.welcomeCoins,
        referral_code: this.generateUniqueReferralCode(),
        referred_by: null,
        referral_count: 0,
        total_spins: 0,
        last_spin: null,
        claimed_tasks: {},
        rewarded_order_ids: [],
        created_at: now,
        updated_at: now,
      };
      db.reward_accounts.push(account);
      if (cfg.welcomeCoins > 0) {
        this.recordTransaction(
          userId,
          'welcome',
          cfg.welcomeCoins,
          `Signup Spin Bonus (+${cfg.welcomeCoins} Coins)`,
        );
      }
      saveDb();
    }
    return account;
  }

  private getSyncedAccount(userId: string) {
    const account = this.getOrCreateAccount(userId);
    const completedOrderCount = this.syncOrderRewards(account);
    return {
      account,
      completedOrderCount,
      hasPurchased: completedOrderCount > 0,
    };
  }

  private recordTransaction(
    userId: string,
    type: RewardTransaction['type'],
    delta: number,
    label: string,
  ): void {
    db.reward_transactions.push({
      id: uuidv4(),
      user_id: userId,
      type,
      delta,
      label,
      created_at: new Date().toISOString(),
    });
  }

  private issueUserCoupon(
    userId: string,
    opts: {
      prefix: string;
      type: 'percentage' | 'fixed';
      value: number;
      minOrderValue: number | null;
      source: RewardCouponSummary['source'];
      label: string;
    },
  ): RewardCouponSummary {
    const suffix = randomBytes(2).toString('hex').toUpperCase();
    const code = `${opts.prefix}-${suffix}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + COUPON_TTL_DAYS * DAILY_CHECKIN_MS).toISOString();
    const id = uuidv4();

    db.coupons.push({
      id,
      code,
      type: opts.type,
      value: opts.value,
      min_order_value: opts.minOrderValue,
      max_discount: opts.type === 'percentage' ? 1000 : null,
      usage_limit: 1,
      per_user_limit: 1,
      usage_count: 0,
      starts_at: null,
      ends_at: expiresAt,
      is_active: true,
      issued_for_user_id: userId,
      reward_source: opts.source,
      reward_label: opts.label,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    });

    return {
      id,
      code,
      type: opts.type,
      value: opts.value,
      label: opts.label,
      source: opts.source,
      expiresAt,
      used: false,
      createdAt: now.toISOString(),
    };
  }

  private resolveTaskDefs(cfg: RewardsConfig) {
    const youtubeCoins = cfg.youtubeCoins ?? TASK_CONFIG.youtube_subscribe.coins;
    const whatsappCoins = cfg.whatsappCoins ?? TASK_CONFIG.whatsapp_community.coins;
    return {
      google_review: {
        ...TASK_CONFIG.google_review,
        coins: cfg.reviewCoins,
        description: `Rate Bingooo Atelier on Google Maps and earn +${cfg.reviewCoins} coins once.`,
        requiresPurchase: false,
      },
      instagram_follow: {
        ...TASK_CONFIG.instagram_follow,
        coins: cfg.followCoins,
        description: `Follow our Instagram drop updates and claim +${cfg.followCoins} coins once.`,
        requiresPurchase: false,
      },
      youtube_subscribe: {
        ...TASK_CONFIG.youtube_subscribe,
        coins: youtubeCoins,
        description: `Subscribe to @bingooo_co_in on YouTube and earn +${youtubeCoins} coins once.`,
        requiresPurchase: false,
      },
      whatsapp_community: {
        ...TASK_CONFIG.whatsapp_community,
        coins: whatsappCoins,
        description: `Join our WhatsApp community for drops and claim +${whatsappCoins} coins once.`,
        requiresPurchase: false,
      },
      daily_checkin: {
        ...TASK_CONFIG.daily_checkin,
        coins: cfg.dailyCheckinCoins,
        requiresPurchase: cfg.dailyCheckinRequiresPurchase,
        description: cfg.dailyCheckinRequiresPurchase
          ? `Collect +${cfg.dailyCheckinCoins} bonus coins every 24h after placing at least 1 store order.`
          : `Collect +${cfg.dailyCheckinCoins} daily bonus coins every 24 hours.`,
      },
      complete_profile: {
        ...TASK_CONFIG.complete_profile,
        coins: cfg.profileCoins,
        requiresPurchase: false,
      },
    } satisfies Record<RewardTaskId, { title: string; description: string; coins: number; requiresPurchase: boolean; actionUrl?: string }>;
  }

  private buildRedeemOptions(cfg: RewardsConfig): RewardRedeemOption[] {
    const tshirtPrice = this.resolveCustomTshirtPrice();
    return REDEEM_OPTIONS.map((opt) =>
      opt.id === 'redeem_free_custom_tshirt'
        ? {
            ...opt,
            coinCost: cfg.freeTshirtThreshold,
            subtitle: `${cfg.freeTshirtThreshold} Coin Milestone · Valid on 1 Custom Studio Tee`,
            value: tshirtPrice,
          }
        : opt,
    );
  }

  private buildTasks(account: StoredRewardAccount, hasPurchased: boolean, cfg: RewardsConfig): RewardTaskStatus[] {
    const now = Date.now();
    const defs = this.resolveTaskDefs(cfg);
    return (Object.keys(defs) as RewardTaskId[]).map((id) => {
      const def = defs[id];
      const lastClaimedAt = account.claimed_tasks?.[id];

      if (id === 'daily_checkin') {
        const elapsed = lastClaimedAt ? now - Date.parse(lastClaimedAt) : DAILY_CHECKIN_MS;
        const onCooldown = Boolean(lastClaimedAt && elapsed < DAILY_CHECKIN_MS);
        const unlocked = !def.requiresPurchase || hasPurchased;
        const canClaim = unlocked && !onCooldown;
        return {
          id,
          title: def.title,
          description: def.description,
          coins: def.coins,
          claimed: onCooldown,
          canClaim,
          requiresPurchase: def.requiresPurchase,
          actionUrl: def.actionUrl,
        };
      }

      const claimed = Boolean(lastClaimedAt);
      return {
        id,
        title: def.title,
        description: def.description,
        coins: def.coins,
        claimed,
        canClaim: !claimed,
        requiresPurchase: def.requiresPurchase,
        actionUrl: def.actionUrl,
      };
    });
  }

  private listUserCoupons(userId: string): RewardCouponSummary[] {
    return db.coupons
      .filter((c) => c.issued_for_user_id === userId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 12)
      .map((c) => {
        const redeemed =
          Number(c.usage_count || 0) >= Number(c.usage_limit || 1) ||
          db.coupon_redemptions.some((r) => r.coupon_id === c.id && r.user_id === userId);
        return {
          id: c.id,
          code: c.code,
          type: c.type,
          value: Number(c.value),
          label:
            c.reward_label ||
            (c.type === 'percentage' ? `${c.value}% OFF Coupon` : `₹${c.value} OFF Voucher`),
          source: (c.reward_source || 'spin') as RewardCouponSummary['source'],
          expiresAt: c.ends_at,
          used: redeemed,
          createdAt: c.created_at,
        };
      });
  }

  private listUserTransactions(userId: string): RewardTransaction[] {
    return db.reward_transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 15)
      .map((t) => ({
        id: t.id,
        type: t.type,
        delta: Number(t.delta),
        label: t.label,
        createdAt: t.created_at,
      }));
  }

  getPublicCatalog() {
    const cfg = this.getRewardsConfig();
    const defs = this.resolveTaskDefs(cfg);
    return {
      spinCost: cfg.spinCost,
      freeTshirtThreshold: cfg.freeTshirtThreshold,
      slices: cfg.slices.map(({ weight: _weight, ...slice }) => slice),
      tasks: (Object.keys(defs) as RewardTaskId[]).map((id) => ({
        id,
        title: defs[id].title,
        description: defs[id].description,
        coins: defs[id].coins,
        claimed: false,
        canClaim: false,
        requiresPurchase: defs[id].requiresPurchase,
        actionUrl: defs[id].actionUrl,
      })),
      redeemOptions: this.buildRedeemOptions(cfg),
    };
  }

  getProfile(userId: string): RewardsProfile {
    const cfg = this.getRewardsConfig();
    const { account, completedOrderCount, hasPurchased } = this.getSyncedAccount(userId);
    return {
      userId,
      coins: account.coins,
      spinCost: cfg.spinCost,
      hasPurchased,
      completedOrderCount,
      freeTshirtThreshold: cfg.freeTshirtThreshold,
      referralCode: account.referral_code,
      referredBy: account.referred_by,
      referralCount: account.referral_count,
      totalSpins: account.total_spins,
      lastSpin: account.last_spin || null,
      slices: cfg.slices.map(({ weight: _weight, ...slice }) => slice),
      tasks: this.buildTasks(account, hasPurchased, cfg),
      redeemOptions: this.buildRedeemOptions(cfg),
      coupons: this.listUserCoupons(userId),
      transactions: this.listUserTransactions(userId),
    };
  }

  private pickWeightedSlice(cfg: RewardsConfig) {
    const active = cfg.slices.filter((s) => s.weight > 0);
    const pool = active.length > 0 ? active : cfg.slices;
    const totalWeight = pool.reduce((sum, s) => sum + Math.max(1, s.weight), 0);
    let roll = randomInt(0, totalWeight);
    for (const slice of pool) {
      const w = Math.max(1, slice.weight);
      if (roll < w) return slice;
      roll -= w;
    }
    return pool[0];
  }

  spinWheel(userId: string): SpinResult {
    const cfg = this.getRewardsConfig();
    const { account } = this.getSyncedAccount(userId);
    if (account.coins < cfg.spinCost) {
      throw new BadRequestException({
        code: 'INSUFFICIENT_COINS',
        message: `You need ${cfg.spinCost} coins to spin. Complete tasks, refer friends, or place an order to earn coins.`,
      });
    }

    account.coins -= cfg.spinCost;
    account.total_spins += 1;
    account.updated_at = new Date().toISOString();
    this.recordTransaction(userId, 'spin_cost', -cfg.spinCost, 'Spin Wheel Entry');

    const picked = this.pickWeightedSlice(cfg);
    const { weight: _weight, ...publicSlice } = picked;
    let coupon: RewardCouponSummary | null = null;
    let bonusCoinsAwarded = 0;
    let message = publicSlice.description;

    const id: WheelSliceId = picked.id;
    if (id === 'discount_5') {
      coupon = this.issueUserCoupon(userId, {
        prefix: 'SPIN5',
        type: 'percentage',
        value: 5,
        minOrderValue: null,
        source: 'spin',
        label: '5% OFF Wheel Reward',
      });
      message = `Unlocked 5% OFF code ${coupon.code}. Apply it at checkout within 7 days.`;
    } else if (id === 'discount_10') {
      coupon = this.issueUserCoupon(userId, {
        prefix: 'SPIN10',
        type: 'percentage',
        value: 10,
        minOrderValue: null,
        source: 'spin',
        label: '10% OFF Wheel Reward',
      });
      message = `Unlocked 10% OFF code ${coupon.code}. Apply it at checkout within 7 days.`;
    } else if (id === 'discount_15') {
      coupon = this.issueUserCoupon(userId, {
        prefix: 'SPIN15',
        type: 'percentage',
        value: 15,
        minOrderValue: null,
        source: 'spin',
        label: '15% OFF Wheel Reward',
      });
      message = `Jackpot! Unlocked 15% OFF code ${coupon.code}.`;
    } else if (id === 'mystery_gift') {
      // Alternate server-side mystery prizes: 50% flat ₹150 voucher, 50% +100 Bonus Coins
      if (randomInt(0, 2) === 0) {
        coupon = this.issueUserCoupon(userId, {
          prefix: 'MYST150',
          type: 'fixed',
          value: 150,
          minOrderValue: 999,
          source: 'mystery',
          label: 'Mystery ₹150 OFF Voucher (Min ₹999)',
        });
        message = `Mystery Gift revealed: ₹150 OFF code ${coupon.code} (min order ₹999)!`;
      } else {
        bonusCoinsAwarded = 100;
        account.coins += bonusCoinsAwarded;
        this.recordTransaction(userId, 'spin_bonus', bonusCoinsAwarded, 'Mystery Gift: +100 Coins');
        message = 'Mystery Gift revealed: +100 Bonus Coins credited to your wallet!';
      }
    }

    account.last_spin = {
      sliceId: id,
      label: publicSlice.label,
      isWin: publicSlice.isWin,
      couponCode: coupon?.code || null,
      bonusCoinsAwarded,
      message,
      spunAt: new Date().toISOString(),
    };

    saveDb();

    return {
      slice: publicSlice,
      coinsRemaining: account.coins,
      bonusCoinsAwarded,
      coupon,
      message,
    };
  }

  claimTask(userId: string, taskId: RewardTaskId) {
    const config = this.getRewardsConfig();
    const { account, hasPurchased } = this.getSyncedAccount(userId);
    const defs = this.resolveTaskDefs(config);
    const def = defs[taskId];
    if (!def) {
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Unknown reward task' });
    }

    if (def.requiresPurchase && !hasPurchased) {
      throw new BadRequestException({
        code: 'PURCHASE_REQUIRED',
        message: `Order at least one item in our store to unlock Daily Check-In (+${def.coins} Coins).`,
      });
    }

    const lastClaimed = account.claimed_tasks?.[taskId];
    if (taskId === 'daily_checkin') {
      if (lastClaimed && Date.now() - Date.parse(lastClaimed) < DAILY_CHECKIN_MS) {
        throw new BadRequestException({
          code: 'TASK_COOLDOWN',
          message: 'Daily check-in already claimed in the last 24 hours.',
        });
      }
    } else if (lastClaimed) {
      throw new BadRequestException({
        code: 'TASK_ALREADY_CLAIMED',
        message: 'This reward task has already been claimed.',
      });
    }

    account.claimed_tasks = {
      ...(account.claimed_tasks || {}),
      [taskId]: new Date().toISOString(),
    };
    account.coins += def.coins;
    account.updated_at = new Date().toISOString();
    this.recordTransaction(userId, 'task', def.coins, def.title);
    saveDb();

    return {
      claimedCoins: def.coins,
      profile: this.getProfile(userId),
    };
  }

  claimReferral(userId: string, rawCode: string) {
    const config = this.getRewardsConfig();
    const code = rawCode.trim().toUpperCase();
    const { account } = this.getSyncedAccount(userId);

    if (account.referred_by) {
      throw new BadRequestException({
        code: 'REFERRAL_ALREADY_CLAIMED',
        message: 'You have already redeemed a referral code on your account.',
      });
    }
    if (account.referral_code === code) {
      throw new BadRequestException({
        code: 'REFERRAL_SELF',
        message: 'You cannot claim your own referral code.',
      });
    }

    const referrer: StoredRewardAccount | undefined = db.reward_accounts.find(
      (a) => a.referral_code === code,
    );
    if (!referrer) {
      throw new NotFoundException({
        code: 'REFERRAL_INVALID',
        message: 'Referral code not found. Double check the code from your friend.',
      });
    }

    const now = new Date().toISOString();
    const rewardCoins = config.referralRewardCoins;
    account.referred_by = code;
    account.coins += rewardCoins;
    account.updated_at = now;
    this.recordTransaction(userId, 'referral', rewardCoins, `Referral Bonus (${code})`);

    referrer.coins += rewardCoins;
    referrer.referral_count += 1;
    referrer.updated_at = now;
    this.recordTransaction(
      referrer.user_id,
      'referral',
      rewardCoins,
      'Friend Joined via Your Referral',
    );

    saveDb();

    return {
      awardedCoins: rewardCoins,
      profile: this.getProfile(userId),
    };
  }

  redeemCoins(userId: string, optionId: RewardRedeemOptionId) {
    const config = this.getRewardsConfig();
    const { account } = this.getSyncedAccount(userId);
    const options = this.buildRedeemOptions(config);
    const option = options.find((o) => o.id === optionId);
    if (!option) {
      throw new NotFoundException({ code: 'REDEEM_NOT_FOUND', message: 'Invalid redeem option' });
    }

    if (account.coins < option.coinCost) {
      throw new BadRequestException({
        code: 'INSUFFICIENT_COINS',
        message: `You need ${option.coinCost} coins to redeem "${option.title}".`,
      });
    }

    account.coins -= option.coinCost;
    account.updated_at = new Date().toISOString();
    this.recordTransaction(userId, 'redeem', -option.coinCost, `Redeemed: ${option.title}`);

    const isFreeTee = option.id === 'redeem_free_custom_tshirt';
    const value = isFreeTee ? option.value : option.value;
    const prefix = isFreeTee
      ? 'FREETEE'
      : option.type === 'fixed'
        ? `COINS${value}`
        : `COIN${value}P`;

    const coupon = this.issueUserCoupon(userId, {
      prefix,
      type: option.type,
      value,
      minOrderValue: isFreeTee ? null : option.type === 'fixed' ? 799 : null,
      source: isFreeTee ? 'free_tshirt' : 'redeem',
      label: isFreeTee ? 'Free Customized T-Shirt Voucher' : option.title,
    });

    saveDb();

    return {
      coupon,
      profile: this.getProfile(userId),
    };
  }

  getAdminOverview(): AdminRewardsOverview {
    this.ensureCollections();
    const config = this.getRewardsConfig();
    const usersById = new Map<string, any>();
    for (const u of db.users || []) {
      if (u?.id) usersById.set(u.id, u);
    }

    // Ensure every registered customer who placed an eligible order has synced order coins
    for (const account of db.reward_accounts as StoredRewardAccount[]) {
      this.syncOrderRewards(account);
    }

    const now = Date.now();
    const rewardCoupons = (db.coupons || []).filter((c) => Boolean(c.issued_for_user_id));

    const accounts: AdminRewardAccountSummary[] = (db.reward_accounts as StoredRewardAccount[])
      .map((acc) => {
        const user = usersById.get(acc.user_id);
        const completedOrderCount = this.getEligibleOrders(acc.user_id).length;
        const activeCouponsCount = rewardCoupons.filter(
          (c) =>
            c.issued_for_user_id === acc.user_id &&
            c.is_active &&
            Number(c.usage_count || 0) < Number(c.usage_limit || 1) &&
            (!c.ends_at || Date.parse(c.ends_at) > now),
        ).length;

        return {
          userId: acc.user_id,
          fullName: user?.full_name || user?.fullName || 'Store Member',
          email: user?.email || '',
          phone: user?.phone || '',
          coins: Number(acc.coins || 0),
          referralCode: acc.referral_code,
          referralCount: Number(acc.referral_count || 0),
          totalSpins: Number(acc.total_spins || 0),
          completedOrderCount,
          lastSpin: acc.last_spin || null,
          activeCouponsCount,
          updatedAt: acc.updated_at || acc.created_at,
        };
      })
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

    const totalCoinsInCirculation = accounts.reduce((sum, a) => sum + a.coins, 0);
    const totalSpins = accounts.reduce((sum, a) => sum + a.totalSpins, 0);
    const totalOrdersRewarded = (db.reward_accounts as StoredRewardAccount[]).reduce(
      (sum, a) => sum + (Array.isArray(a.rewarded_order_ids) ? a.rewarded_order_ids.length : 0),
      0,
    );
    const totalFreeTshirtsClaimed = rewardCoupons.filter(
      (c) => c.reward_source === 'free_tshirt',
    ).length;
    const totalActiveRewardCoupons = accounts.reduce((sum, a) => sum + a.activeCouponsCount, 0);

    const recentTransactions = [...(db.reward_transactions || [])]
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, 30)
      .map((t) => {
        const user = usersById.get(t.user_id);
        return {
          id: t.id,
          userId: t.user_id,
          userName: user?.full_name || user?.email || t.user_id.slice(0, 8),
          type: t.type,
          delta: Number(t.delta),
          label: t.label,
          createdAt: t.created_at,
        };
      });

    return {
      config,
      stats: {
        totalWallets: accounts.length,
        totalCoinsInCirculation,
        totalSpins,
        totalOrdersRewarded,
        totalFreeTshirtsClaimed,
        totalActiveRewardCoupons,
      },
      accounts,
      recentTransactions,
    };
  }

  adjustCoinsAdmin(userId: string, delta: number, reason: string): AdminRewardsOverview {
    const userExists = (db.users || []).some((u) => u.id === userId) ||
      (db.reward_accounts || []).some((a) => a.user_id === userId);
    if (!userExists) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'Customer account not found' });
    }

    const { account } = this.getSyncedAccount(userId);
    const prev = account.coins;
    const next = Math.max(0, prev + delta);
    const appliedDelta = next - prev;

    account.coins = next;
    account.updated_at = new Date().toISOString();
    this.recordTransaction(
      userId,
      appliedDelta >= 0 ? 'task' : 'redeem',
      appliedDelta,
      `Admin: ${reason.trim()}`,
    );
    saveDb();

    return this.getAdminOverview();
  }
}
