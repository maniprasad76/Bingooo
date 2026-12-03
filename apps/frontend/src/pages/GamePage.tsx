import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Coins,
  Copy,
  Gift,
  Lock,
  LogIn,
  RotateCw,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  RewardCouponSummary,
  RewardRedeemOptionId,
  RewardsProfile,
  RewardTaskId,
  SpinResult,
  WheelSlice,
} from '../lib/rewards';
import { SEO } from '../components/common/SEO';
import { useToast } from '../components/ui/ToastContext';
import { InstagramIcon, WhatsAppIcon, YouTubeIcon } from '../components/ui/SocialIcons';
import { api, ApiError } from '../lib/api/client';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import {
  BINGOOO_COMMUNITY_URL,
  BINGOOO_INSTAGRAM_URL,
  BINGOOO_YOUTUBE_SUBSCRIBE_URL,
  getWhatsAppUrl,
} from '../lib/social';
import { useAuthStore } from '../store/auth';

const PENDING_REF_KEY = 'bingooo_pending_ref';

const FALLBACK_SLICES: WheelSlice[] = [
  {
    id: 'discount_5',
    index: 0,
    label: '5% OFF',
    shortLabel: '5% OFF',
    description: 'Single-use 5% discount voucher valid across the store.',
    isWin: true,
  },
  {
    id: 'bad_luck',
    index: 1,
    label: 'Bad Luck',
    shortLabel: 'BAD LUCK',
    description: 'No prize this round — try your luck on the next spin.',
    isWin: false,
  },
  {
    id: 'discount_10',
    index: 2,
    label: '10% OFF',
    shortLabel: '10% OFF',
    description: 'Single-use 10% discount voucher valid across the store.',
    isWin: true,
  },
  {
    id: 'mystery_gift',
    index: 3,
    label: 'Mystery Gift',
    shortLabel: 'MYSTERY',
    description: 'Reveals either a ₹150 OFF voucher or +100 Bonus Coins.',
    isWin: true,
  },
  {
    id: 'discount_15',
    index: 4,
    label: '15% OFF',
    shortLabel: '15% OFF',
    description: 'Rare 15% discount voucher valid across all garments.',
    isWin: true,
  },
];

const FALLBACK_CATALOG: Pick<
  RewardsProfile,
  'spinCost' | 'freeTshirtThreshold' | 'slices' | 'tasks' | 'redeemOptions'
> = {
  spinCost: 50,
  freeTshirtThreshold: 500,
  slices: FALLBACK_SLICES,
  tasks: [
    {
      id: 'google_review',
      title: 'Leave a Google Review',
      description: 'Rate Bingooo Atelier on Google Maps and earn +50 coins once.',
      coins: 50,
      claimed: false,
      canClaim: true,
      actionUrl: 'https://maps.app.goo.gl/8YoG4Y6FKkXBRnsLA',
    },
    {
      id: 'instagram_follow',
      title: 'Follow @bingooo.co.in',
      description: 'Follow our Instagram drop updates and claim +50 coins once.',
      coins: 50,
      claimed: false,
      canClaim: true,
      actionUrl: BINGOOO_INSTAGRAM_URL,
    },
    {
      id: 'youtube_subscribe',
      title: 'Subscribe on YouTube',
      description: 'Subscribe to @bingooo_co_in on YouTube and earn +50 coins once.',
      coins: 50,
      claimed: false,
      canClaim: true,
      actionUrl: BINGOOO_YOUTUBE_SUBSCRIBE_URL,
    },
    {
      id: 'whatsapp_community',
      title: 'Join WhatsApp Community',
      description: 'Join our WhatsApp community for drops and claim +50 coins once.',
      coins: 50,
      claimed: false,
      canClaim: true,
      actionUrl: BINGOOO_COMMUNITY_URL,
    },
    {
      id: 'daily_checkin',
      title: 'Daily Check-In',
      description: 'Collect +5 bonus coins every 24h after placing at least 1 store order.',
      coins: 5,
      claimed: false,
      canClaim: true,
      requiresPurchase: true,
    },
    {
      id: 'complete_profile',
      title: 'Complete Store Profile',
      description: 'Verify your name and phone details in your account.',
      coins: 25,
      claimed: false,
      canClaim: true,
    },
  ],
  redeemOptions: [
    {
      id: 'redeem_free_custom_tshirt',
      title: 'Free Customized T-Shirt',
      subtitle: '500 Coin Milestone · Valid on 1 Custom Studio Tee',
      coinCost: 500,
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
  ],
};

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function buildWedgePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

const SLICE_PALETTES = [
  { fill: '#FFFFFF', text: '#171717' },
  { fill: '#171717', text: '#FFFFFF' },
  { fill: '#F3F3F3', text: '#171717' },
  { fill: '#171717', text: '#FFFFFF' },
  { fill: '#EAEAEA', text: '#171717' },
];

export function GamePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [catalog, setCatalog] = useState(FALLBACK_CATALOG);
  const [profile, setProfile] = useState<RewardsProfile | null>(null);
  const [profileResolved, setProfileResolved] = useState(false);

  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastSpinResult, setLastSpinResult] = useState<SpinResult | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const urlRefParam = useMemo(
    () => searchParams.get('ref')?.trim().toUpperCase() || '',
    [searchParams],
  );
  const [lastSyncedUrlRef, setLastSyncedUrlRef] = useState(urlRefParam);
  const [friendCode, setFriendCode] = useState(() => {
    if (urlRefParam) return urlRefParam;
    try {
      return localStorage.getItem(PENDING_REF_KEY) || '';
    } catch {
      return '';
    }
  });
  if (urlRefParam && urlRefParam !== lastSyncedUrlRef) {
    setLastSyncedUrlRef(urlRefParam);
    setFriendCode(urlRefParam);
  }

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openedExternalTasks, setOpenedExternalTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!urlRefParam) return;
    try {
      localStorage.setItem(PENDING_REF_KEY, urlRefParam);
    } catch {
      // Ignore private browsing storage error
    }
  }, [urlRefParam]);

  const loadRewards = useCallback(async () => {
    try {
      const publicData = await api.get<typeof FALLBACK_CATALOG>('/rewards/catalog');
      if (publicData?.slices?.length) {
        setCatalog(publicData);
      }
    } catch {
      // Fall back to static minimal wheel definition when offline
    }

    if (!isAuthenticated) {
      setProfile(null);
      setProfileResolved(true);
      return;
    }

    try {
      const me = await api.get<RewardsProfile>('/rewards/me');
      setProfile(me);
    } catch {
      // Keep public view intact if API unavailable
    } finally {
      setProfileResolved(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const publicData = await api.get<typeof FALLBACK_CATALOG>('/rewards/catalog');
        if (active && publicData?.slices?.length) {
          setCatalog(publicData);
        }
      } catch {
        // Fall back to static minimal wheel definition when offline
      }

      if (!isAuthenticated) {
        await Promise.resolve();
        if (active) {
          setProfile(null);
          setProfileResolved(true);
        }
        return;
      }

      try {
        const me = await api.get<RewardsProfile>('/rewards/me');
        if (active) setProfile(me);
      } catch {
        // Keep public view intact if API unavailable
      } finally {
        if (active) setProfileResolved(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const loadingProfile = isAuthenticated && !profile && !profileResolved;
  const activeProfile = isAuthenticated ? profile : null;
  const slices = activeProfile?.slices || catalog.slices;
  const tasks = activeProfile?.tasks || catalog.tasks;
  const redeemOptions = activeProfile?.redeemOptions || catalog.redeemOptions;
  const spinCost = activeProfile?.spinCost ?? catalog.spinCost;
  const hasPurchased = Boolean(activeProfile?.hasPurchased);
  const completedOrderCount = activeProfile?.completedOrderCount ?? 0;
  const freeTshirtThreshold = activeProfile?.freeTshirtThreshold ?? catalog.freeTshirtThreshold ?? 500;
  const coinsBalance = activeProfile?.coins ?? 0;
  const freeTshirtPct = Math.min(100, Math.round((coinsBalance / freeTshirtThreshold) * 100));
  const coupons: RewardCouponSummary[] = activeProfile?.coupons || [];

  const shareUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.bingooo.co.in';
    return profile?.referralCode ? `${base}/game?ref=${profile.referralCode}` : `${base}/game`;
  }, [profile?.referralCode]);

  const copyText = async (value: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      triggerHaptic('light');
      toast({ title: `${label} copied`, variant: 'success' });
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      toast({ title: 'Unable to copy', variant: 'danger' });
    }
  };

  const animateWheelToIndex = (index: number) => {
    const segAngle = 360 / slices.length;
    const centerAngle = index * segAngle + segAngle / 2;
    const targetMod = (360 - centerAngle) % 360;
    setRotationDeg((prev) => {
      const currentMod = ((prev % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      return prev + 1800 + delta;
    });
  };

  const handleSignInForRewards = (mode: 'login' | 'signup' = 'signup') => {
    triggerHaptic('light');
    sessionStorage.setItem('bingooo_auth_redirect', '/game');
    navigate(mode === 'signup' ? '/signup' : '/login');
  };

  const handleSpin = async () => {
    if (isSpinning) return;

    if (!isAuthenticated) {
      setDemoNotice(
        'Sign up or sign in to unlock the Spin Wheel with 50 free Signup Coins — your prize automatically waits for you at Checkout!'
      );
      toast({
        title: 'Sign up to unlock Spin Wheel',
        description: 'Create an account to claim your +50 Coins signup spin.',
        variant: 'info',
      });
      return;
    }

    setDemoNotice(null);
    setLastSpinResult(null);
    setIsSpinning(true);
    triggerHaptic('medium');

    try {
      const result = await api.post<SpinResult>('/rewards/spin');
      animateWheelToIndex(result.slice.index);
      setTimeout(async () => {
        setIsSpinning(false);
        setLastSpinResult(result);
        triggerHaptic(result.slice.isWin ? 'medium' : 'light');
        await loadRewards();
      }, 4200);
    } catch (err) {
      setIsSpinning(false);
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to spin right now. Please try again.';
      toast({ title: 'Cannot Spin', description: msg, variant: 'danger' });
    }
  };

  const handleClaimTask = async (taskId: RewardTaskId, actionUrl?: string) => {
    if (!isAuthenticated) {
      handleSignInForRewards();
      return;
    }

    if (actionUrl && !openedExternalTasks[taskId]) {
      window.open(actionUrl, '_blank', 'noopener,noreferrer');
      setOpenedExternalTasks((prev) => ({ ...prev, [taskId]: true }));
      toast({
        title: 'Link opened',
        description: 'Return here and click Claim Coins once completed.',
        variant: 'info',
      });
      return;
    }

    setBusyAction(`task:${taskId}`);
    try {
      const res = await api.post<{ claimedCoins: number; profile: RewardsProfile }>(
        '/rewards/tasks/claim',
        { taskId }
      );
      setProfile(res.profile);
      triggerHaptic('medium');
      toast({
        title: `+${res.claimedCoins} Coins added`,
        description: 'Ready to spin the wheel or redeem in your wallet.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Could not claim reward',
        description: err instanceof ApiError ? err.message : 'Try again shortly.',
        variant: 'danger',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleClaimReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      handleSignInForRewards();
      return;
    }
    const clean = friendCode.trim().toUpperCase();
    if (!clean) return;

    setBusyAction('referral');
    try {
      const res = await api.post<{ awardedCoins: number; profile: RewardsProfile }>(
        '/rewards/referral/claim',
        { referralCode: clean }
      );
      setProfile(res.profile);
      setFriendCode('');
      try {
        localStorage.removeItem(PENDING_REF_KEY);
      } catch {
        // ignore
      }
      triggerHaptic('medium');
      toast({
        title: `+${res.awardedCoins} Referral Coins credited`,
        description: 'Both you and your friend earned bonus coins.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Referral failed',
        description: err instanceof ApiError ? err.message : 'Invalid or already claimed code.',
        variant: 'danger',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRedeem = async (optionId: RewardRedeemOptionId) => {
    if (!isAuthenticated) {
      handleSignInForRewards();
      return;
    }

    setBusyAction(`redeem:${optionId}`);
    try {
      const res = await api.post<{ coupon: RewardCouponSummary; profile: RewardsProfile }>(
        '/rewards/redeem',
        { optionId }
      );
      setProfile(res.profile);
      triggerHaptic('medium');
      toast({
        title: `Unlocked ${res.coupon.code}`,
        description: 'Apply this coupon code directly at checkout.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Insufficient coins',
        description: err instanceof ApiError ? err.message : 'Earn more coins to redeem.',
        variant: 'danger',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const renderTaskIcon = (taskId: RewardTaskId) => {
    if (taskId === 'google_review') return <Star size={17} strokeWidth={1.6} />;
    if (taskId === 'instagram_follow') return <InstagramIcon className="w-4 h-4" />;
    if (taskId === 'youtube_subscribe') return <YouTubeIcon className="w-4 h-4" />;
    if (taskId === 'whatsapp_community') return <WhatsAppIcon className="w-4 h-4" />;
    if (taskId === 'daily_checkin') return <Sparkles size={17} strokeWidth={1.6} />;
    return <UserCheck size={17} strokeWidth={1.6} />;
  };

  return (
    <main className="bg-white text-[#171717] font-sans antialiased selection:bg-[#171717] selection:text-white">
      <SEO
        title="Spin & Rewards Game — Win Discounts & Coins | Bingooo®"
        description="Spin the Bingooo reward wheel to unlock 5%, 10%, or 15% off codes, mystery gifts, and earn coins via referrals and reviews."
        canonical="https://www.bingooo.co.in/game"
      />

      {/* =========================================================
          1. HERO + SPIN WHEEL ARENA (#F3F3F3 Rounded Bottom Band)
      ========================================================= */}
      <div className="bg-white">
        <section className="bg-[#F3F3F3] rounded-b-[40px] sm:rounded-b-[64px] border-b border-[#EAEAEA] pt-10 pb-16 sm:pt-14 sm:pb-20">
          <div className="container-bingooo">
            {/* Compact Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 max-w-5xl mx-auto mb-10 pb-5 border-b border-[#E2E2E2]">
              <div className="inline-flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#171717]">
                  Bingooo Arcade
                </span>
                <span className="text-xs text-[#737373] hidden sm:inline">
                  {isAuthenticated ? `Spin once per ${spinCost} coins` : 'Sign up to unlock +50 Coins free spin'}
                </span>
              </div>

              {isAuthenticated ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="px-4 py-1.5 rounded-full bg-white border border-[#E5E5E5] inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                    <Coins size={14} className="text-[#171717]" />
                    <span className="font-mono">
                      {loadingProfile ? '...' : `${coinsBalance} Coins`}
                    </span>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5E5E5] text-[11px] font-mono text-[#737373]">
                    {completedOrderCount} {completedOrderCount === 1 ? 'Order' : 'Orders'}
                  </div>
                  <div className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5E5E5] text-[11px] font-mono text-[#737373]">
                    {coupons.filter((c) => !c.used).length} Active Codes
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSignInForRewards('signup')}
                    className="h-9 px-4 rounded-full bg-[#171717] hover:bg-[#333333] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogIn size={13} />
                    <span>Sign up · +50 Coins Spin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSignInForRewards('login')}
                    className="h-9 px-3.5 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] text-[#171717] text-xs font-medium inline-flex items-center transition-colors cursor-pointer"
                  >
                    <span>Sign in</span>
                  </button>
                </div>
              )}
            </div>

            {/* Two-Column Interactive Wheel Arena */}
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
              {/* Left: Minimal Monochrome SVG Spin Wheel */}
              <div className="flex flex-col items-center">
                <div className="relative w-[300px] h-[300px] sm:w-[368px] sm:h-[368px] flex items-center justify-center">
                  {/* Crisp Top Pointer Triangle */}
                  <div
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_3px_8px_rgba(0,0,0,0.2)]"
                    aria-hidden="true"
                  >
                    <svg width="26" height="24" viewBox="0 0 26 24">
                      <path
                        d="M13 23L2 2h22L13 23z"
                        fill="#171717"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>

                  {/* Rotating Monochrome SVG Wheel */}
                  <div
                    className="w-full h-full rounded-full p-2 bg-white border border-[#E5E5E5] shadow-[0_14px_40px_rgba(0,0,0,0.08)]"
                  >
                    <svg
                      viewBox="0 0 400 400"
                      className="w-full h-full rounded-full"
                      style={{
                        transform: `rotate(${rotationDeg}deg)`,
                        transition: isSpinning
                          ? 'transform 4200ms cubic-bezier(0.16, 1, 0.3, 1)'
                          : 'none',
                      }}
                    >
                      {slices.map((slice, idx) => {
                        const segAngle = 360 / slices.length;
                        const start = idx * segAngle;
                        const end = start + segAngle;
                        const midAngle = start + segAngle / 2;
                        const palette = SLICE_PALETTES[idx % SLICE_PALETTES.length];
                        return (
                          <g key={slice.id}>
                            <path
                              d={buildWedgePath(200, 200, 196, start, end)}
                              fill={palette.fill}
                              stroke="#E5E5E5"
                              strokeWidth="1.5"
                            />
                            <g transform={`translate(200, 200) rotate(${midAngle})`}>
                              <text
                                x="0"
                                y="-122"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill={palette.text}
                                fontSize="13.5"
                                fontWeight="700"
                                fontFamily="Manrope, sans-serif"
                                letterSpacing="0.06em"
                              >
                                {slice.shortLabel}
                              </text>
                            </g>
                          </g>
                        );
                      })}
                      <circle
                        cx="200"
                        cy="200"
                        r="196"
                        fill="none"
                        stroke="#171717"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>

                  {/* Center Hub Button with Official Submark */}
                  <button
                    type="button"
                    onClick={handleSpin}
                    disabled={isSpinning}
                    aria-label="Spin the wheel"
                    className="absolute z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white border-2 border-[#171717] shadow-[0_6px_20px_rgba(0,0,0,0.14)] flex items-center justify-center p-2.5 hover:scale-105 active:scale-95 transition-transform disabled:opacity-70 cursor-pointer"
                  >
                    <img
                      src="/bingooo-submark.png?v=3"
                      alt="Spin"
                      className="w-full h-full object-contain select-none"
                    />
                  </button>
                </div>

                {/* Primary Spin Action Pill */}
                <div className="mt-7 flex flex-col items-center gap-2.5 text-center">
                  <button
                    type="button"
                    onClick={handleSpin}
                    disabled={isSpinning}
                    className="h-11 px-7 rounded-full bg-[#171717] hover:bg-[#333333] disabled:bg-[#737373] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 transition-colors shadow-sm cursor-pointer"
                  >
                    {isSpinning ? (
                      <RotateCw size={15} className="animate-spin" />
                    ) : isAuthenticated ? (
                      <RotateCw size={15} />
                    ) : (
                      <Lock size={14} />
                    )}
                    <span>
                      {isSpinning
                        ? 'Spinning...'
                        : isAuthenticated
                          ? `Spin Wheel (${spinCost} Coins)`
                          : 'Sign up to Unlock Spin'}
                    </span>
                  </button>

                  {!isAuthenticated ? (
                    <span className="text-[11px] text-[#737373] max-w-xs">
                      Unlock instantly on signup with +50 free Coins. Your won coupon is shown at Checkout when placing your order.
                    </span>
                  ) : (
                    coinsBalance < spinCost && (
                      <span className="text-[11px] text-[#737373]">
                        Low on coins — refer friends, review, or place an order for +{spinCost} coins.
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Right: Editorial Copy + Signup Unlock / Live Outcome Card */}
              <div className="text-left space-y-6">
                <div>
                  <h1 className="m-0 font-heading font-semibold text-[clamp(30px,4vw,46px)] leading-[1.1] tracking-[-0.03em]">
                    <span className="text-[#171717]">Spin &amp; collect </span>
                    <span className="text-[#737373]">drop rewards.</span>
                  </h1>
                  <p className="mt-3 text-xs sm:text-sm text-[#737373] leading-relaxed max-w-md">
                    Unlock on signup with +50 free Coins to spin for 5%, 10%, 15% OFF or a Mystery Gift. Your reward appears automatically at Checkout to confirm with your order. Reach 500 Coins for a Free Customized T-Shirt.
                  </p>
                </div>

                {/* Signup Gate Card (Signed-out only) */}
                {(!isAuthenticated || demoNotice) && !lastSpinResult && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#171717] shadow-[0_4px_20px_rgba(0,0,0,0.04)] space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]">
                        <Lock size={12} />
                        <span>Signup Reward Gate</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] text-[10px] font-mono text-[#737373]">
                        +50 Coins on Signup
                      </span>
                    </div>
                    <p className="m-0 text-xs sm:text-sm text-[#171717] font-medium leading-relaxed">
                      {demoNotice ||
                        'Sign up or sign in to unlock the Spin Wheel with 50 Starter Coins — apply whatever you win right on the Checkout page when placing your order.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSignInForRewards('signup')}
                        className="h-9 px-5 rounded-full bg-[#171717] hover:bg-[#333333] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogIn size={13} />
                        <span>Sign up to Spin (+50 Coins)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSignInForRewards('login')}
                        className="h-9 px-4 rounded-full border border-[#E5E5E5] hover:border-[#171717] text-[#171717] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Already Signed Up? Sign in</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Saved Spin Result Summary when signed in (prior spin from profile) */}
                {isAuthenticated && activeProfile?.lastSpin && !lastSpinResult && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E5E5E5] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                        Latest Spin Result
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] text-[10px] font-mono text-[#171717]">
                        Ready at Checkout
                      </span>
                    </div>
                    <div className="text-lg font-heading font-bold text-[#171717]">
                      {activeProfile.lastSpin.label}
                    </div>
                    <p className="m-0 text-xs text-[#737373] leading-relaxed">
                      {activeProfile.lastSpin.message}
                    </p>
                    {activeProfile.lastSpin.couponCode && (
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <div className="px-3 py-1.5 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-xs font-bold text-[#171717]">
                          {activeProfile.lastSpin.couponCode}
                        </div>
                        <Link
                          to="/checkout"
                          className="h-9 px-4 rounded-full bg-[#171717] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#333333] transition-colors"
                        >
                          <span>Confirm at Checkout</span>
                          <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Outcome Reveal Card */}
                {lastSpinResult && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#171717] shadow-[0_6px_24px_rgba(0,0,0,0.06)] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
                        {lastSpinResult.slice.isWin ? 'Reward Unlocked' : 'Round Result'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#171717] text-white text-[10px] font-mono font-semibold">
                        {lastSpinResult.coinsRemaining} Coins Left
                      </span>
                    </div>

                    <div className="text-xl font-heading font-bold text-[#171717]">
                      {lastSpinResult.slice.label}
                    </div>
                    <p className="m-0 text-xs text-[#737373] leading-relaxed">
                      {lastSpinResult.message}
                    </p>

                    {lastSpinResult.coupon && (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <div className="px-3.5 py-2 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-xs font-bold text-[#171717]">
                          {lastSpinResult.coupon.code}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(lastSpinResult.coupon!.code, 'spin-coupon', 'Coupon code')
                          }
                          className="h-9 px-3.5 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {copiedKey === 'spin-coupon' ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedKey === 'spin-coupon' ? 'Copied' : 'Copy'}</span>
                        </button>
                        <Link
                          to="/checkout"
                          className="h-9 px-4 rounded-full bg-[#171717] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#333333] transition-colors"
                        >
                          <span>Confirm at Checkout</span>
                          <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Slice Odds / Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                  {slices.map((s) => (
                    <div
                      key={s.id}
                      className="px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-left"
                    >
                      <div className="text-[11px] font-semibold text-[#171717] truncate">
                        {s.label}
                      </div>
                      <div className="text-[10px] font-mono text-[#737373]">
                        {s.isWin ? 'Instant Win' : 'Try Again'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================
          2. EARN COINS: REFERRALS & MISSIONS (#FFFFFF Rounded Band)
      ========================================================= */}
      <div className="bg-[#F3F3F3]">
        <section className="bg-white rounded-b-[40px] sm:rounded-b-[64px] border-b border-[#EAEAEA] py-14 sm:py-20">
          <div className="container-bingooo">
            <div className="relative flex items-center justify-center mb-10 sm:mb-12">
              <div className="absolute inset-x-0 h-px bg-[#E2E2E2]" aria-hidden="true" />
              <span className="relative bg-white border border-[#E5E5E5] rounded-full px-5 py-1.5 text-[11px] font-medium text-[#171717] -rotate-2 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
                Earn Coins
              </span>
            </div>

            <div className="max-w-xl mx-auto text-center mb-8">
              <h2 className="m-0 font-heading font-semibold text-[clamp(22px,3vw,32px)] leading-[1.2] tracking-[-0.025em]">
                <span className="text-[#171717]">Refer friends, order &amp; review </span>
                <span className="text-[#737373]">to stack coins.</span>
              </h2>
            </div>

            {/* Every Order Bonus Strip */}
            <div className="max-w-5xl mx-auto mb-6 p-4 sm:p-5 rounded-2xl bg-[#F3F3F3] border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#171717] shrink-0">
                  <ShoppingBag size={17} strokeWidth={1.6} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#171717]">
                    Every Store Order = +50 Coins
                  </div>
                  <div className="text-xs text-[#737373]">
                    {hasPurchased
                      ? `${completedOrderCount} qualifying ${completedOrderCount === 1 ? 'order' : 'orders'} rewarded automatically · Daily Check-In (+5 Coins) unlocked`
                      : 'Earn +50 Coins on every placed order and unlock Daily Check-In (+5 Coins / day).'}
                  </div>
                </div>
              </div>
              <Link
                to="/shop"
                className="h-9 px-4 rounded-full bg-[#171717] hover:bg-[#333333] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <span>{hasPurchased ? 'Shop Again' : 'Shop Now'}</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>

            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-6">
              {/* Referral Hub */}
              <div className="p-6 sm:p-8 rounded-2xl bg-[#F3F3F3] border border-[#E5E5E5] flex flex-col justify-between space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#171717] mb-4">
                    <Users size={12} />
                    <span>+50 Coins Each</span>
                  </div>
                  <h3 className="m-0 font-heading font-semibold text-xl text-[#171717]">
                    Invite a Friend
                  </h3>
                  <p className="mt-2 mb-0 text-xs text-[#737373] leading-relaxed">
                    Share your personal referral link. When your friend claims your code, both of you receive +50 Coins (= 1 wheel spin).
                  </p>
                </div>

                {isAuthenticated && profile ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white border border-[#E5E5E5]">
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase text-[#737373]">
                          Your Code
                        </div>
                        <div className="font-mono text-sm font-bold text-[#171717] truncate">
                          {profile.referralCode}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => copyText(shareUrl, 'ref-link', 'Referral link')}
                          className="h-8 px-3 rounded-full bg-[#171717] text-white text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedKey === 'ref-link' ? <Check size={12} /> : <Share2 size={12} />}
                          <span>{copiedKey === 'ref-link' ? 'Copied' : 'Copy Link'}</span>
                        </button>
                        <a
                          href={getWhatsAppUrl(
                            `Join Bingooo with my referral code ${profile.referralCode} for +50 bonus spin coins: ${shareUrl}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 w-8 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] grid place-items-center transition-colors"
                          aria-label="Share referral on WhatsApp"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 text-[#171717]" />
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSignInForRewards('login')}
                    className="h-10 px-5 rounded-full bg-[#171717] text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn size={13} />
                    <span>Sign in to Get Your Referral Link</span>
                  </button>
                )}

                {/* Claim Friend's Code */}
                <form
                  onSubmit={handleClaimReferral}
                  className="pt-4 border-t border-[#E2E2E2] space-y-2"
                >
                  <label
                    htmlFor="friend-referral-code"
                    className="block text-[11px] font-semibold text-[#171717]"
                  >
                    {profile?.referredBy
                      ? `Claimed friend code: ${profile.referredBy}`
                      : 'Have a friend’s referral code?'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="friend-referral-code"
                      type="text"
                      value={friendCode}
                      onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
                      disabled={Boolean(profile?.referredBy)}
                      placeholder="BNG-XXXXXX"
                      className="flex-1 h-10 px-3.5 rounded-full bg-white border border-[#E5E5E5] text-xs font-mono uppercase text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#171717] disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={
                        busyAction === 'referral' || Boolean(profile?.referredBy) || !friendCode.trim()
                      }
                      className="h-10 px-4 rounded-full bg-[#171717] hover:bg-[#333333] disabled:bg-[#A3A3A3] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      {busyAction === 'referral' ? 'Claiming...' : 'Claim'}
                    </button>
                  </div>
                </form>
              </div>

              {/* 4 Missions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tasks.map((task) => {
                  const busy = busyAction === `task:${task.id}`;
                  const needsExternalClick = Boolean(task.actionUrl) && !openedExternalTasks[task.id] && !task.claimed;
                  const purchaseLocked = Boolean(task.requiresPurchase) && !hasPurchased;
                  return (
                    <div
                      key={task.id}
                      className="p-5 rounded-2xl bg-white border border-[#E5E5E5] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-9 h-9 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] flex items-center justify-center text-[#171717]">
                            {renderTaskIcon(task.id)}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {purchaseLocked && (
                              <span className="px-2 py-0.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-[9px] text-[#737373] inline-flex items-center gap-1">
                                <Lock size={10} />
                                <span>1+ Order</span>
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-[10px] font-semibold text-[#171717]">
                              +{task.coins} Coins
                            </span>
                          </div>
                        </div>
                        <h3 className="m-0 text-sm font-semibold text-[#171717]">
                          {task.title}
                        </h3>
                        <p className="m-0 text-xs text-[#737373] leading-relaxed">
                          {task.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {task.actionUrl && !task.claimed && openedExternalTasks[task.id] && (
                          <a
                            href={task.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-9 px-3 rounded-full border border-[#E5E5E5] hover:border-[#171717] text-[11px] font-medium inline-flex items-center gap-1 text-[#171717]"
                          >
                            <span>Open</span>
                            <ArrowUpRight size={12} />
                          </a>
                        )}
                        {purchaseLocked ? (
                          <Link
                            to="/shop"
                            className="flex-1 h-9 px-4 rounded-full bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#171717] border border-[#E5E5E5] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Lock size={12} />
                            <span>Order to Unlock</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled={busy || (isAuthenticated && !task.canClaim)}
                            onClick={() => handleClaimTask(task.id, task.actionUrl)}
                            className={`flex-1 h-9 px-4 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              isAuthenticated && task.claimed
                                ? 'bg-[#F3F3F3] text-[#737373] border border-[#E5E5E5] cursor-default'
                                : 'bg-[#171717] hover:bg-[#333333] text-white'
                            }`}
                          >
                            {isAuthenticated && task.claimed ? (
                              <>
                                <Check size={13} />
                                <span>Claimed</span>
                              </>
                            ) : needsExternalClick ? (
                              <>
                                <span>Open &amp; Earn</span>
                                <ArrowUpRight size={13} />
                              </>
                            ) : busy ? (
                              <span>Claiming...</span>
                            ) : (
                              <span>Claim +{task.coins} Coins</span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================
          3. REDEEM SHOP & REWARDS WALLET (#F3F3F3 Band)
      ========================================================= */}
      <section className="bg-[#F3F3F3] pt-14 pb-16 sm:pt-16 sm:pb-20">
        <div className="container-bingooo max-w-5xl">
          <div className="relative flex items-center justify-center mb-10 sm:mb-12">
            <div className="absolute inset-x-0 h-px bg-[#E2E2E2]" aria-hidden="true" />
            <span className="relative bg-white border border-[#E5E5E5] rounded-full px-5 py-1.5 text-[11px] font-medium text-[#171717] rotate-1 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              Redeem Store
            </span>
          </div>

          {/* 500-Coin Grand Milestone Progress */}
          <div className="mb-8 p-6 sm:p-7 rounded-2xl bg-white border border-[#171717] shadow-[0_6px_20px_rgba(0,0,0,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#737373]">
                  Grand Milestone Reward
                </div>
                <h3 className="m-0 mt-1 font-heading font-semibold text-lg sm:text-xl text-[#171717]">
                  Reach {freeTshirtThreshold} Coins → Claim a Free Customized T-Shirt
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="px-3.5 py-1.5 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-xs font-semibold text-[#171717]">
                  {coinsBalance} / {freeTshirtThreshold} Coins
                </span>
                <button
                  type="button"
                  disabled={
                    busyAction === 'redeem:redeem_free_custom_tshirt' ||
                    (isAuthenticated && coinsBalance < freeTshirtThreshold)
                  }
                  onClick={() => handleRedeem('redeem_free_custom_tshirt')}
                  className="h-10 px-5 rounded-full bg-[#171717] hover:bg-[#333333] disabled:bg-[#D4D4D4] disabled:text-[#737373] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Gift size={14} />
                  <span>
                    {busyAction === 'redeem:redeem_free_custom_tshirt'
                      ? 'Issuing...'
                      : !isAuthenticated
                        ? 'Sign in to Claim'
                        : coinsBalance >= freeTshirtThreshold
                          ? 'Claim Free Custom Tee'
                          : `${freeTshirtThreshold - coinsBalance} Coins Left`}
                  </span>
                </button>
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F3F3F3] overflow-hidden border border-[#E5E5E5]">
              <div
                className="h-full bg-[#171717] transition-all duration-500"
                style={{ width: `${freeTshirtPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-12">
            {redeemOptions.map((opt) => {
              const busy = busyAction === `redeem:${opt.id}`;
              const enoughCoins = !isAuthenticated || coinsBalance >= opt.coinCost;
              const isMilestone = opt.id === 'redeem_free_custom_tshirt';
              return (
                <div
                  key={opt.id}
                  className={`p-6 rounded-2xl bg-white flex flex-col justify-between gap-5 ${
                    isMilestone ? 'border border-[#171717]' : 'border border-[#E5E5E5]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="w-9 h-9 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] flex items-center justify-center text-[#171717]">
                        <Gift size={16} strokeWidth={1.6} />
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-[11px] font-semibold text-[#171717]">
                        {opt.coinCost} Coins
                      </span>
                    </div>
                    <h3 className="m-0 text-base font-semibold text-[#171717]">{opt.title}</h3>
                    <p className="mt-1 mb-0 text-xs text-[#737373]">{opt.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    disabled={busy || !enoughCoins}
                    onClick={() => handleRedeem(opt.id)}
                    className="h-10 px-4 rounded-full bg-[#171717] hover:bg-[#333333] disabled:bg-[#D4D4D4] disabled:text-[#737373] text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Ticket size={13} />
                    <span>
                      {busy
                        ? 'Issuing...'
                        : !enoughCoins
                          ? `Need ${opt.coinCost - coinsBalance} more`
                          : `Redeem (${opt.coinCost})`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Unlocked Coupon Wallet */}
          {isAuthenticated && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="m-0 font-heading font-semibold text-lg text-[#171717]">
                    My Unlocked Coupons
                  </h3>
                  <p className="mt-0.5 mb-0 text-xs text-[#737373]">
                    Apply any active code directly on the Checkout page.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="h-9 px-4 rounded-full border border-[#E5E5E5] hover:border-[#171717] text-xs font-medium text-[#171717] inline-flex items-center gap-1.5"
                >
                  <span>Shop Collection</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>

              {coupons.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#737373] bg-[#FAFAFA] rounded-xl border border-[#EFEFEF]">
                  No coupons unlocked yet. Spin the wheel or redeem coins above!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {coupons.map((c) => (
                    <div
                      key={c.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        c.used
                          ? 'bg-[#FAFAFA] border-[#E5E5E5] opacity-60'
                          : 'bg-[#F3F3F3] border-[#E5E5E5]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-[#171717]">{c.label}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-[#737373]">
                            Expires {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E5E5] text-[9px] font-mono uppercase text-[#171717]">
                          {c.used ? 'Used' : c.source}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E2E2]">
                        <span className="font-mono text-xs font-bold text-[#171717]">{c.code}</span>
                        {!c.used && (
                          <button
                            type="button"
                            onClick={() => copyText(c.code, c.id, 'Coupon code')}
                            className="px-2.5 py-1 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === c.id ? <Check size={11} /> : <Copy size={11} />}
                            <span>{copiedKey === c.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default GamePage;
