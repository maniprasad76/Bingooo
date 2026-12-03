import { useEffect, useMemo, useState } from 'react';
import { api, STOREFRONT_URL } from '../lib/api';
import { useToast } from '../components/Toast';
import {
  Coins,
  ExternalLink,
  Gift,
  Plus,
  RefreshCw,
  RotateCw,
  Save,
  Search,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';

interface WheelSliceConfig {
  id: 'discount_5' | 'bad_luck' | 'discount_10' | 'mystery_gift' | 'discount_15' | 'better_luck';
  index: number;
  label: string;
  shortLabel: string;
  description: string;
  isWin: boolean;
  weight: number;
}

interface RewardsConfig {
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
  slices: WheelSliceConfig[];
  updatedAt: string;
}

interface RewardAccountSummary {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  coins: number;
  referralCode: string;
  referralCount: number;
  totalSpins: number;
  completedOrderCount: number;
  lastSpin: {
    sliceId: string;
    label: string;
    isWin: boolean;
    couponCode: string | null;
    message: string;
    spunAt: string;
  } | null;
  activeCouponsCount: number;
  updatedAt: string;
}

interface AdminRewardsOverview {
  config: RewardsConfig;
  stats: {
    totalWallets: number;
    totalCoinsInCirculation: number;
    totalSpins: number;
    totalOrdersRewarded: number;
    totalFreeTshirtsClaimed: number;
    totalActiveRewardCoupons: number;
  };
  accounts: RewardAccountSummary[];
  recentTransactions: Array<{
    id: string;
    userId: string;
    userName: string;
    type: string;
    delta: number;
    label: string;
    createdAt: string;
  }>;
}

export function RewardsPage() {
  const { toast } = useToast();
  const [overview, setOverview] = useState<AdminRewardsOverview | null>(null);
  const [draft, setDraft] = useState<RewardsConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const [adjustTarget, setAdjustTarget] = useState<RewardAccountSummary | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<number>(50);
  const [adjustReason, setAdjustReason] = useState<string>('Storefront Bonus');
  const [adjusting, setAdjusting] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const data = await api.get<AdminRewardsOverview>('/rewards/admin/overview');
      setOverview(data);
      setDraft(data.config);
    } catch (err: any) {
      toast.error('Failed to load rewards', err?.message || 'Could not fetch rewards overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const totalSliceWeight = useMemo(
    () => (draft?.slices || []).reduce((sum, s) => sum + Math.max(0, Number(s.weight || 0)), 0),
    [draft?.slices],
  );

  const filteredAccounts = useMemo(() => {
    const rows = overview?.accounts || [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (a) =>
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.referralCode.toLowerCase().includes(q) ||
        (a.lastSpin?.label || '').toLowerCase().includes(q),
    );
  }, [overview?.accounts, search]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (totalSliceWeight <= 0) {
      toast.error('Invalid wheel weights', 'At least one slice must have weight above 0.');
      return;
    }

    setSaving(true);
    try {
      const updated = await api.put<RewardsConfig>('/rewards/admin/config', {
        spinCost: Number(draft.spinCost),
        welcomeCoins: Number(draft.welcomeCoins),
        orderRewardCoins: Number(draft.orderRewardCoins),
        referralRewardCoins: Number(draft.referralRewardCoins),
        freeTshirtThreshold: Number(draft.freeTshirtThreshold),
        freeTshirtValue: Number(draft.freeTshirtValue),
        reviewCoins: Number(draft.reviewCoins),
        followCoins: Number(draft.followCoins),
        youtubeCoins: Number(draft.youtubeCoins ?? 50),
        whatsappCoins: Number(draft.whatsappCoins ?? 50),
        dailyCheckinCoins: Number(draft.dailyCheckinCoins),
        dailyCheckinRequiresPurchase: Boolean(draft.dailyCheckinRequiresPurchase),
        profileCoins: Number(draft.profileCoins),
        slices: draft.slices.map((s) => ({
          id: s.id,
          label: s.label,
          shortLabel: s.shortLabel,
          description: s.description,
          weight: Number(s.weight),
        })),
      });
      setDraft(updated);
      setOverview((prev) => (prev ? { ...prev, config: updated } : prev));
      toast.success('Rewards Config Saved', 'Live storefront /game & /checkout updated immediately.');
    } catch (err: any) {
      toast.error('Save Failed', err?.message || 'Unable to update rewards configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleAdjustCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget || !adjustDelta || !adjustReason.trim()) return;
    setAdjusting(true);
    try {
      const next = await api.post<AdminRewardsOverview>('/rewards/admin/adjust-coins', {
        userId: adjustTarget.userId,
        delta: Number(adjustDelta),
        reason: adjustReason.trim(),
      });
      setOverview(next);
      setAdjustTarget(null);
      toast.success('Coins Updated', `Adjusted ${adjustTarget.fullName} by ${adjustDelta > 0 ? '+' : ''}${adjustDelta} Coins.`);
    } catch (err: any) {
      toast.error('Adjustment Failed', err?.message || 'Could not update member coins.');
    } finally {
      setAdjusting(false);
    }
  };

  const stats = overview?.stats;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-[#111111] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] bg-[#111111] text-white px-2 py-0.5">
              LOYALTY & ARCADE ENGINE
            </span>
            <span className="text-[#111111]/40 font-mono">•</span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#111111]/70">
              LIVE STOREFRONT SYNC
            </span>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111] font-sans mt-1">
            Spin Wheel &amp; Coin Rewards
          </h1>
          <p className="text-xs text-[#111111]/70 mt-0.5 font-medium">
            Configure Spin Wheel odds, coin payouts, Free Custom T-Shirt milestone, and customer wallets.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={`${STOREFRONT_URL}/game`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline gap-1.5"
          >
            <span>Open Live /game</span>
            <ExternalLink size={13} />
          </a>
          <button
            onClick={loadOverview}
            className="btn-outline p-2.5"
            disabled={loading}
            title="Refresh rewards data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-[#111111] p-4 shadow-[4px_4px_0px_#111111]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase text-[#111111]/70">Active Wallets</span>
            <Users size={16} />
          </div>
          <p className="text-2xl font-black font-mono text-[#111111] mt-2">{stats?.totalWallets ?? 0}</p>
          <span className="text-[10px] font-mono text-[#111111]/60 uppercase">{stats?.totalOrdersRewarded ?? 0} Orders Rewarded</span>
        </div>

        <div className="bg-white border-2 border-[#111111] p-4 shadow-[4px_4px_0px_#111111]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase text-[#111111]/70">Coins In Circulation</span>
            <Coins size={16} />
          </div>
          <p className="text-2xl font-black font-mono text-[#111111] mt-2">{stats?.totalCoinsInCirculation ?? 0}</p>
          <span className="text-[10px] font-mono text-[#111111]/60 uppercase">Threshold: {draft?.freeTshirtThreshold ?? 500} Coins</span>
        </div>

        <div className="bg-white border-2 border-[#111111] p-4 shadow-[4px_4px_0px_#111111]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase text-[#111111]/70">Total Wheel Spins</span>
            <RotateCw size={16} />
          </div>
          <p className="text-2xl font-black font-mono text-[#111111] mt-2">{stats?.totalSpins ?? 0}</p>
          <span className="text-[10px] font-mono text-[#111111]/60 uppercase">{stats?.totalActiveRewardCoupons ?? 0} Active Reward Codes</span>
        </div>

        <div className="bg-white border-2 border-[#111111] p-4 shadow-[4px_4px_0px_#111111]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase text-[#111111]/70">Free Tees Claimed</span>
            <Gift size={16} />
          </div>
          <p className="text-2xl font-black font-mono text-[#111111] mt-2">{stats?.totalFreeTshirtsClaimed ?? 0}</p>
          <span className="text-[10px] font-mono text-[#111111]/60 uppercase">500 Coin Milestone Redemptions</span>
        </div>
      </div>

      {/* Live Config Form */}
      {draft && (
        <form onSubmit={handleSaveConfig} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spin Wheel Odds */}
          <div className="bg-white border-2 border-[#111111] p-5 shadow-[4px_4px_0px_#111111] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2.5">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-[#111111] font-mono">
                  Spin Wheel Weights &amp; Labels
                </h2>
                <p className="text-[11px] text-[#111111]/70">
                  Relative server-side probability weights ({totalSliceWeight} total weight).
                </p>
              </div>
              <Sparkles size={16} />
            </div>

            <div className="space-y-3">
              {draft.slices.map((slice, idx) => {
                const pct =
                  totalSliceWeight > 0
                    ? ((Math.max(0, Number(slice.weight || 0)) / totalSliceWeight) * 100).toFixed(1)
                    : '0.0';
                return (
                  <div
                    key={slice.id}
                    className="p-3 border border-[#111111]/25 bg-[#FAFAFA] grid grid-cols-12 gap-2.5 items-center"
                  >
                    <div className="col-span-5">
                      <label className="text-[9px] font-mono uppercase text-[#111111]/60 block">
                        Slice Label
                      </label>
                      <input
                        type="text"
                        value={slice.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  slices: prev.slices.map((s, i) =>
                                    i === idx ? { ...s, label: val } : s,
                                  ),
                                }
                              : prev,
                          );
                        }}
                        className="admin-input py-1 px-2 text-xs font-semibold"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] font-mono uppercase text-[#111111]/60 block">
                        Wheel Text
                      </label>
                      <input
                        type="text"
                        maxLength={14}
                        value={slice.shortLabel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  slices: prev.slices.map((s, i) =>
                                    i === idx ? { ...s, shortLabel: val } : s,
                                  ),
                                }
                              : prev,
                          );
                        }}
                        className="admin-input py-1 px-2 text-xs font-mono uppercase"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[9px] font-mono uppercase text-[#111111]/60 block">
                        Weight
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={slice.weight}
                        onChange={(e) => {
                          const w = Math.max(0, Number(e.target.value || 0));
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  slices: prev.slices.map((s, i) =>
                                    i === idx ? { ...s, weight: w } : s,
                                  ),
                                }
                              : prev,
                          );
                        }}
                        className="admin-input py-1 px-2 text-xs font-mono font-bold"
                      />
                    </div>
                    <div className="col-span-2 text-right font-mono text-xs font-black text-[#111111]">
                      {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coin Payouts & Thresholds */}
          <div className="bg-white border-2 border-[#111111] p-5 shadow-[4px_4px_0px_#111111] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2.5">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-[#111111] font-mono">
                  Coin Economy &amp; Free Tee Milestone
                </h2>
                <p className="text-[11px] text-[#111111]/70">
                  Synced directly with Storefront /game &amp; Checkout.
                </p>
              </div>
              <Coins size={16} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: 'welcomeCoins', label: 'Signup Spin Coins' },
                { key: 'spinCost', label: 'Coins Per Spin' },
                { key: 'orderRewardCoins', label: 'Every Order Coins' },
                { key: 'referralRewardCoins', label: 'Referral Bonus' },
                { key: 'reviewCoins', label: 'Google Review' },
                { key: 'followCoins', label: 'Instagram Follow' },
                { key: 'youtubeCoins', label: 'YouTube Subscribe' },
                { key: 'whatsappCoins', label: 'WhatsApp Community' },
                { key: 'dailyCheckinCoins', label: 'Daily Check-In' },
                { key: 'profileCoins', label: 'Profile Bonus' },
                { key: 'freeTshirtThreshold', label: 'Free Tee Goal Coins' },
                { key: 'freeTshirtValue', label: 'Free Tee Cap (₹)' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="text-[10px] font-mono font-bold uppercase text-[#111111]/70 block mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={field.key === 'freeTshirtThreshold' ? 50 : field.key === 'spinCost' ? 1 : 0}
                    value={(draft as any)[field.key] ?? 50}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0);
                      setDraft((prev) => (prev ? { ...prev, [field.key]: val } : prev));
                    }}
                    className="admin-input py-1.5 px-2.5 text-xs font-mono font-bold"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.dailyCheckinRequiresPurchase}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev ? { ...prev, dailyCheckinRequiresPurchase: e.target.checked } : prev,
                  )
                }
                className="w-4 h-4 accent-[#111111]"
              />
              <span className="text-xs font-semibold text-[#111111]">
                Require at least 1 store order before claiming Daily Check-In (+{draft.dailyCheckinCoins} Coins)
              </span>
            </label>

            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary gap-2">
                <Save size={14} />
                <span>{saving ? 'Saving Live Config…' : 'Save & Publish Rules'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Customer Coin Wallets */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 border-2 border-[#111111] shadow-[3px_3px_0px_#111111]">
          <div className="relative w-full sm:w-96">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#111111]/50" />
            <input
              type="text"
              placeholder="Search member, email, BNG code, spin prize..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input pl-9 py-1.5 text-xs font-mono font-semibold"
            />
          </div>
          <span className="text-[11px] font-mono font-bold uppercase text-[#111111]">
            {filteredAccounts.length} Reward Accounts
          </span>
        </div>

        <div className="admin-table-container">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Coins Balance</th>
                  <th>Orders</th>
                  <th>Spins &amp; Latest Spin</th>
                  <th>Referrals</th>
                  <th>Active Vouchers</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 font-mono text-xs uppercase text-[#111111]/60">
                      Loading Rewards Directory…
                    </td>
                  </tr>
                ) : filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 font-mono text-xs uppercase text-[#111111]/60">
                      No reward wallets yet. Accounts appear here once customers sign in or spin.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc) => (
                    <tr key={acc.userId} className="hover:bg-[#FAF7F2]">
                      <td>
                        <div className="font-bold text-xs text-[#111111]">{acc.fullName}</div>
                        <div className="text-[10px] font-mono text-[#111111]/60">{acc.email || acc.userId.slice(0, 12)}</div>
                      </td>
                      <td>
                        <span className="font-mono font-black text-xs px-2 py-0.5 border border-[#111111] bg-white">
                          {acc.coins} Coins
                        </span>
                      </td>
                      <td className="font-mono text-xs font-bold">{acc.completedOrderCount}</td>
                      <td>
                        <div className="text-xs font-semibold text-[#111111]">
                          {acc.lastSpin ? acc.lastSpin.label : 'No spins yet'}
                        </div>
                        <div className="text-[10px] font-mono text-[#111111]/60">
                          {acc.totalSpins} spins{acc.lastSpin?.couponCode ? ` · ${acc.lastSpin.couponCode}` : ''}
                        </div>
                      </td>
                      <td>
                        <div className="font-mono text-xs font-bold">{acc.referralCode}</div>
                        <div className="text-[10px] font-mono text-[#111111]/60">{acc.referralCount} invited</div>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold">
                          <Ticket size={12} />
                          {acc.activeCouponsCount}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAdjustTarget(acc);
                            setAdjustDelta(50);
                            setAdjustReason('Storefront Bonus');
                          }}
                          className="btn-outline py-1 px-2.5 text-[11px] inline-flex items-center gap-1"
                        >
                          <Plus size={12} />
                          <span>Adjust Coins</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Adjust Coins Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white border-2 border-[#111111] max-w-md w-full p-6 shadow-[8px_8px_0px_#111111] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
              <div>
                <h3 className="text-sm font-black uppercase font-mono text-[#111111]">
                  Adjust Coins · {adjustTarget.fullName}
                </h3>
                <span className="text-[11px] font-mono text-[#111111]/60">
                  Current balance: {adjustTarget.coins} Coins
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="w-7 h-7 border border-[#111111] flex items-center justify-center"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleAdjustCoins} className="space-y-3">
              <div>
                <label className="text-[10px] font-mono font-bold uppercase block mb-1">
                  Coin Delta (+ to credit, - to deduct)
                </label>
                <input
                  type="number"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(Number(e.target.value || 0))}
                  className="admin-input py-2 px-3 text-xs font-mono font-bold"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-mono font-bold uppercase block mb-1">
                  Audit Reason
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="admin-input py-2 px-3 text-xs font-semibold"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAdjustTarget(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={adjusting} className="btn-primary">
                  {adjusting ? 'Updating…' : 'Apply Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
