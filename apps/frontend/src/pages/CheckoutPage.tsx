import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { trackBeginCheckout } from '../lib/analytics';
import { m, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ShieldCheck,
  CreditCard,
  Lock,
  MapPin,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  CheckCircle2,
  Zap,
  Check,
  BadgePercent,
  Tag,
  Gift,
  ArrowUpRight,
} from 'lucide-react';
import type { RewardsProfile } from '../lib/rewards';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '../hooks/useCart';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/ui/Logo';
import { api } from '../lib/api/client';
import { useToast } from '../components/ui/ToastContext';
import { useAuthStore } from '../store/auth';
import { SEO } from '../components/common/SEO';
import { PhonePeIcon, GooglePayIcon, PaytmIcon, UpiIcon } from '../components/checkout/PaymentAppIcons';
import { resolveImageUrl } from '../lib/utils';
import { getCartItemMeta } from '../lib/cartMeta';

const addressSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid 10-digit mobile number required'),
  line1: z.string().min(5, 'Street address is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(6, 'Valid 6-digit PIN code required'),
  country: z.string().default('IN'),
});

type AddressFormData = z.infer<typeof addressSchema>;
type PaymentMethodType = 'upi' | 'cards';
type UpiAppType = 'phonepe' | 'gpay' | 'paytm' | 'any';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiAppType>('phonepe');
  const [isProcessing, setIsProcessing] = useState(false);
  const [userSelectedAddressId, setUserSelectedAddressId] = useState<string | null>(null);
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);
  const initialCouponCode = (location.state as any)?.couponCode || '';
  const initialDiscount = (location.state as any)?.discount || 0;
  const [activeCoupon, setActiveCoupon] = useState<{ code: string; discount: number } | null>(
    initialCouponCode ? { code: initialCouponCode, discount: initialDiscount } : null
  );
  const [couponInput, setCouponInput] = useState(initialCouponCode);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const checkoutTracked = useRef(false);

  useEffect(() => {
    if (cart?.total && !checkoutTracked.current) {
      checkoutTracked.current = true;
      trackBeginCheckout(cart.total, cart.itemCount || 1);
    }
  }, [cart?.total, cart?.itemCount]);

  // Load live payment configuration from backend
  const { data: paymentConfig } = useQuery({
    queryKey: ['payment-config'],
    queryFn: () =>
      api.get<{
        prepaid_discount_percentage: number;
      }>('/payments/config'),
    staleTime: 30000,
  });

  const prepaidDiscountPct = Number(paymentConfig?.prepaid_discount_percentage) || 5;

  // Load saved customer addresses
  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<any[]>('/users/addresses'),
  });

  // Load Spin Wheel result and active reward vouchers for checkout confirmation
  const { data: rewardsProfile } = useQuery({
    queryKey: ['rewards-profile'],
    queryFn: () => api.get<RewardsProfile>('/rewards/me'),
    enabled: Boolean(user),
    staleTime: 15000,
  });

  const [mountTimestamp] = useState(() => Date.now());
  const unusedRewardCoupons = useMemo(() => {
    const list = rewardsProfile?.coupons || [];
    return list.filter((c) => !c.used && Date.parse(c.expiresAt) > mountTimestamp);
  }, [rewardsProfile?.coupons, mountTimestamp]);

  const autoAppliedRewardRef = useRef(false);

  const defaultAddress = useMemo(() => {
    if (!addresses || addresses.length === 0) return null;
    return addresses.find((a: any) => a.is_default) || addresses[0] || null;
  }, [addresses]);

  const selectedAddressId = userSelectedAddressId ?? defaultAddress?.id ?? 'custom';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: user?.fullName || '',
      phone: user?.phone || '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'IN',
    },
  });

  const hasAppliedDefaultAddress = useRef(false);

  // Sync default address form fields once when addresses become available
  useEffect(() => {
    if (defaultAddress && !hasAppliedDefaultAddress.current) {
      hasAppliedDefaultAddress.current = true;
      setValue('name', defaultAddress.name);
      setValue('phone', defaultAddress.phone);
      setValue('line1', defaultAddress.line1);
      setValue('line2', defaultAddress.line2 || '');
      setValue('city', defaultAddress.city);
      setValue('state', defaultAddress.state);
      setValue('postalCode', defaultAddress.postal_code || defaultAddress.postalCode);
    }
  }, [defaultAddress, setValue]);

  // Load Razorpay script on mount
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const handleSelectSavedAddress = (addr: any) => {
    setUserSelectedAddressId(addr.id);
    setValue('name', addr.name);
    setValue('phone', addr.phone);
    setValue('line1', addr.line1);
    setValue('line2', addr.line2 || '');
    setValue('city', addr.city);
    setValue('state', addr.state);
    setValue('postalCode', addr.postal_code || addr.postalCode);
  };

  const subtotal = cart?.subtotal || 0;
  const couponDiscount = activeCoupon?.discount || 0;
  const subtotalAfterCoupon = Math.max(0, subtotal - couponDiscount);
  const prepaidDiscount = Math.round(subtotalAfterCoupon * (prepaidDiscountPct / 100));
  const shippingFee = 0;
  const total = Math.max(0, subtotalAfterCoupon - prepaidDiscount + shippingFee);

  const applyCouponCode = useCallback(
    async (rawCode: string, silent = false) => {
      const code = rawCode.trim().toUpperCase();
      if (!code || subtotal <= 0) return;
      if (!silent) setIsValidatingCoupon(true);
      try {
        const res = await api.post<any>('/coupons/validate', {
          code,
          orderSubtotal: subtotal,
        });
        const validCode = res.code || res.coupon?.code || code;
        const discount = Number(res.discountAmount ?? res.discount ?? 0);
        setActiveCoupon({ code: validCode, discount });
        setCouponInput(validCode);
        if (!silent) {
          toast({
            title: 'Coupon applied!',
            description: `Saved ₹${discount} with code ${validCode}.`,
            variant: 'success',
          });
        }
      } catch (err: any) {
        if (!silent) {
          toast({
            title: 'Invalid coupon',
            description: err.message || 'Coupon code could not be applied.',
            variant: 'danger',
          });
        }
      } finally {
        if (!silent) setIsValidatingCoupon(false);
      }
    },
    [subtotal, toast],
  );

  useEffect(() => {
    if (
      autoAppliedRewardRef.current ||
      activeCoupon ||
      initialCouponCode ||
      subtotal <= 0 ||
      unusedRewardCoupons.length === 0
    ) {
      return;
    }
    autoAppliedRewardRef.current = true;
    const preferredCode =
      rewardsProfile?.lastSpin?.couponCode &&
      unusedRewardCoupons.some((c) => c.code === rewardsProfile.lastSpin?.couponCode)
        ? rewardsProfile.lastSpin.couponCode
        : unusedRewardCoupons[0].code;
    void applyCouponCode(preferredCode, true);
  }, [
    activeCoupon,
    initialCouponCode,
    subtotal,
    unusedRewardCoupons,
    rewardsProfile?.lastSpin?.couponCode,
    applyCouponCode,
  ]);

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await applyCouponCode(couponInput, false);
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
    setCouponInput('');
    toast({ title: 'Coupon removed', variant: 'info' });
  };

  const onSubmit = async (addressData: AddressFormData) => {
    if (isProcessing) return;
    if (!cart?.id || !cart.items || cart.items.length === 0) {
      toast({ title: 'Cart is empty', variant: 'danger' });
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Create order on backend (100% prepaid)
      const order = await api.post<any>('/orders', {
        cartId: cart.id,
        couponCode: activeCoupon?.code || undefined,
        paymentMethod: 'prepaid',
        shippingAddress: addressData,
      });

      // 2. Handle Razorpay Payment Flow
      const rzpOrder = await api.post<any>('/payments/razorpay/order', {
        orderId: order.id,
      });

      // Ensure Razorpay script is loaded
      if (!(window as any).Razorpay) {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error('Razorpay SDK failed to load. Please check your internet connection.');
        }
      }

      const razorpayKey = String(rzpOrder.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
      if (!razorpayKey) {
        throw new Error('Razorpay Key ID is not configured. Please set VITE_RAZORPAY_KEY_ID in your environment.');
      }
      const razorpayOrderId = rzpOrder.order_id || rzpOrder.razorpayOrderId;
      const orderDescription = `Order #${order.order_number}`;

      // Configure direct UPI instrument routing
      const upiAppMapping: Record<string, string> = {
        phonepe: 'phonepe',
        gpay: 'google_pay',
        paytm: 'paytm',
      };

      const rzpConfig: any = {
        key: razorpayKey,
        amount: rzpOrder.amount, // order total in paise
        currency: rzpOrder.currency || 'INR',
        name: 'Bingooo Luxury Streetwear',
        description: orderDescription,
        order_id: razorpayOrderId,
        prefill: {
          name: addressData.name,
          contact: addressData.phone,
          email: user?.email || undefined,
          method: paymentMethod === 'upi' ? 'upi' : undefined,
        },

        theme: { color: '#111111' },
        handler: async (response: any) => {
          try {
            setIsProcessing(true);
            await api.post('/payments/razorpay/verify', {
              orderId: order.id,
              order_id: response.razorpay_order_id,
              payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            clearCart();
            toast({
              title: 'Payment Confirmed!',
              description: `Order #${order.order_number} successfully placed.`,
              variant: 'success',
            });
            navigate(`/order-success/${encodeURIComponent(order.order_number)}`, {
              replace: true,
              state: { order, paid: true },
            });
          } catch (verifyErr: any) {
            toast({
              title: 'Payment verification failed',
              description: verifyErr.message || 'Signature check failed. Contact support if debited.',
              variant: 'danger',
            });
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast({
              title: 'Payment Cancelled',
              description: 'Payment session closed. You can retry anytime.',
              variant: 'default',
            });
            setIsProcessing(false);
          },
        },
      };

      // If specific UPI app selected, optimize Razorpay display
      if (paymentMethod === 'upi' && selectedUpiApp !== 'any') {
        const targetApp = upiAppMapping[selectedUpiApp];
        if (targetApp) {
          rzpConfig.config = {
            display: {
              blocks: {
                preferred_upi: {
                  name: `Pay with ${selectedUpiApp === 'phonepe'
                    ? 'PhonePe'
                    : selectedUpiApp === 'gpay'
                      ? 'Google Pay'
                      : 'Paytm'
                    }`,
                  instruments: [
                    {
                      method: 'upi',
                      flows: ['intent', 'qr', 'collect'],
                      apps: [targetApp],
                    },
                  ],
                },
              },
              sequence: ['block.preferred_upi'],
              preferences: {
                show_default_blocks: true,
              },
            },
          };
        }
      }

      const rzp = new (window as any).Razorpay(rzpConfig);

      rzp.on('payment.failed', (failResponse: any) => {
        const desc =
          failResponse?.error?.description ||
          failResponse?.error?.reason ||
          'Payment could not be completed. Please try again.';
        toast({
          title: 'Payment Failed',
          description: desc,
          variant: 'danger',
        });
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err: any) {
      toast({
        title: 'Order failed',
        description: err.message || 'Unable to place order. Please try again.',
        variant: 'danger',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="container-narrow py-20 text-center">
        <Logo variant="red" size="lg" className="mb-4" />
        <h1 className="sr-only">Secure Checkout</h1>
        <h2 className="text-display-sm font-bold text-ink">Your bag is empty</h2>
        <p className="mt-2 text-body text-muted">Add some heavyweight essentials before checking out.</p>
        <Button variant="primary" className="mt-6" onClick={() => navigate('/shop')}>
          Browse Catalog
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] font-sans antialiased py-8 lg:py-12">
      <SEO
        title="Secure Checkout"
        description="Complete your Bingooo purchase securely with 256-bit encryption. PhonePe, Google Pay, Paytm, Cards, and NetBanking supported."
        noindex={true}
      />
      <h1 className="sr-only">Secure Checkout</h1>
      <div className="container-bingooo">
        <div className="mb-4 sm:mb-6 flex items-center justify-between border-b border-[#E5E5E5] pb-4">
          <Logo variant="red" size="md" />
          <div className="flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#111111] shadow-xs">
            <Lock size={12} className="text-[#111111]" />
            <span>256-Bit Encrypted</span>
          </div>
        </div>

        {/* Responsive Checkout Stepper: Desktop / Tablet */}
        <nav aria-label="Checkout Progress" className="hidden sm:flex items-center justify-center gap-4 py-3.5 mb-6 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#111111]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E5E5] bg-white shadow-xs">
              <Check size={12} strokeWidth={3} className="text-[#111111]" />
            </span>
            <span>1. Bag</span>
          </div>
          <span className="h-px w-8 bg-[#E5E5E5]" />
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#111111]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-white shadow-xs">2</span>
            <span>2. Shipping &amp; Payment</span>
          </div>
          <span className="h-px w-8 bg-[#E5E5E5]" />
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#737373]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E5E5] bg-[#FAFAFA] text-[#737373]">3</span>
            <span>3. Confirmation</span>
          </div>
        </nav>

        {/* Responsive Checkout Stepper: Compact Mobile (<640px) */}
        <div className="sm:hidden mb-4 py-2.5 px-3.5 rounded-xl border border-[#E5E5E5] bg-white shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-white text-[10px] font-bold">2</span>
            <span className="text-xs font-bold text-[#111111]">Step 2: Shipping &amp; Payment</span>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737373]">Next: Confirm</span>
        </div>

        {/* Mobile Collapsible Order Summary Accordion (lg:hidden) */}
        <div className="lg:hidden mb-6 rounded-2xl border border-[#E5E5E5] bg-white shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setIsMobileSummaryOpen(!isMobileSummaryOpen)}
            className="w-full px-4 py-3.5 flex items-center justify-between bg-[#FAFAFA] text-left border-b border-[#E5E5E5] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag size={15} className="text-[#111111]" />
              <span className="text-xs font-black text-[#111111] uppercase tracking-wide font-mono">
                {isMobileSummaryOpen ? 'Hide Order Summary' : 'Show Order Summary'}
              </span>
              {isMobileSummaryOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </div>
            <span className="font-mono text-sm font-black text-[#111111]">₹{total}</span>
          </button>

          <AnimatePresence>
            {isMobileSummaryOpen && (
              <m.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-4">
                  <div className="space-y-3 max-h-56 overflow-y-auto divide-y divide-[#111111]/10">
                    {cart.items.map((item: any) => {
                      const meta = getCartItemMeta(
                        item.variantId || item.variant_id || item.variant?.id || item.id,
                        item.product?.title || item.productTitle,
                        item.product?.slug,
                      );
                      const title = item.product?.title || item.productTitle || meta?.title || 'Garment';
                      const size = item.variant?.size || meta?.size || '';
                      const rawImg =
                        item.customization?.previewKey ||
                        item.customization?.preview_key ||
                        item.customization?.preview_url ||
                        item.image ||
                        item.imageUrl ||
                        item.image_url ||
                        item.product?.primaryImage ||
                        item.product?.primary_image ||
                        item.product?.image ||
                        item.product?.imageUrl ||
                        item.product?.image_url ||
                        item.product?.images?.[0]?.url ||
                        item.product?.images?.[0]?.object_key ||
                        item.product?.images?.[0] ||
                        item.variant?.image ||
                        item.variant?.imageUrl ||
                        item.variant?.image_url ||
                        item.variant?.product?.primaryImage ||
                        item.variant?.product?.primary_image ||
                        item.variant?.product?.imageUrl ||
                        item.variant?.product?.image_url ||
                        item.variant?.product?.images?.[0]?.url ||
                        item.variant?.product?.images?.[0]?.object_key ||
                        item.variant?.product?.images?.[0] ||
                        meta?.image;
                      const imageUrl = rawImg
                        ? resolveImageUrl(
                          typeof rawImg === 'string'
                            ? rawImg
                            : rawImg.url || rawImg.object_key || rawImg.src || '',
                        )
                        : '';
                      const itemPrice =
                        item.total ??
                        (item.unitPrice
                          ? item.unitPrice * item.quantity
                          : item.price
                            ? item.price * item.quantity
                            : item.total_price ??
                            (item.unit_price
                              ? item.unit_price * item.quantity
                              : meta?.price
                                ? meta.price * item.quantity
                                : 0));

                      return (
                        <div key={item.id} className="pt-2.5 first:pt-0 flex gap-3 text-left">
                          <div className="h-12 w-12 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center shrink-0 overflow-hidden relative">
                            {imageUrl ? (
                              <img loading="lazy" decoding="async"
                                src={imageUrl}
                                alt={title}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                  const fallback = (e.target as HTMLElement).nextElementSibling;
                                  if (fallback) (fallback as HTMLElement).style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <span
                              className="font-heading font-black text-[10px] text-[#737373] flex items-center justify-center"
                              style={{ display: imageUrl ? 'none' : 'flex' }}
                            >
                              BGO
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-black uppercase text-[#111111] truncate">{title}</h4>
                            <span className="text-[10px] font-mono text-[#737373] block">
                              Size: {size || 'M'} • Qty: {item.quantity}
                            </span>
                            <div className="text-xs font-mono font-black text-[#111111] mt-0.5">
                              ₹{Number(itemPrice || 0).toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5 border-t border-[#E5E5E5] pt-3 text-xs">
                    <div className="flex justify-between font-mono text-[#737373]">
                      <span>SUBTOTAL</span>
                      <span className="font-black text-[#111111]">₹{subtotal}</span>
                    </div>
                    {prepaidDiscount > 0 && (
                      <div className="flex justify-between font-mono text-[#111111] font-bold bg-[#111111] p-1 border border-[#E5E5E5]">
                        <span className="flex items-center gap-1">
                          <BadgePercent size={12} />
                          PREPAID DISCOUNT ({prepaidDiscountPct}%)
                        </span>
                        <span>−₹{prepaidDiscount}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-mono text-[#737373]">
                      <span>DELIVERY / SHIPPING</span>
                      <span className="font-bold text-[#111111]">FREE</span>
                    </div>
                    <div className="flex justify-between font-mono text-[#737373]">
                      <span>TAXES</span>
                      <span className="font-bold text-[#111111]">INCLUSIVE</span>
                    </div>
                    <div className="border-t border-[#E5E5E5] pt-2 flex justify-between font-bold text-[#111111]">
                      <span>TOTAL PAYABLE</span>
                      <span className="text-base text-[#111111]">₹{total}</span>
                    </div>
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-12">
          {/* Left Column: Shipping & Payment (7 cols) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Saved Addresses Picker */}
            {addresses.length > 0 && (
              <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-2 mb-3">
                  <MapPin size={14} className="text-[#111111]" /> Select Saved Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr: any) => (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all text-left text-xs ${selectedAddressId === addr.id
                        ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111] font-semibold text-[#111111]'
                        : 'border-[#E5E5E5] hover:border-[#111111]/50 text-[#737373]'
                        }`}
                    >
                      <div className="font-black text-[#111111] uppercase">{addr.name}</div>
                      <div className="truncate">{addr.line1}</div>
                      <div className="font-mono text-[11px]">
                        {addr.city}, {addr.postal_code}
                      </div>
                    </div>
                  ))}
                  <div
                    onClick={() => setUserSelectedAddressId('custom')}
                    className={`p-3.5 rounded-xl border border-dashed cursor-pointer flex items-center justify-center text-xs font-bold uppercase tracking-wider transition-all ${selectedAddressId === 'custom'
                      ? 'border-[#111111] bg-[#FAFAFA] text-[#111111]'
                      : 'border-[#E5E5E5] hover:border-[#111111]/60 text-[#737373]'
                      }`}
                  >
                    + Enter New Address
                  </div>
                </div>
              </div>
            )}

            {/* Address Details Form */}
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-4">
                <h2 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">
                  1. Shipping Address
                </h2>
                <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Delivery
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  placeholder="e.g. Aditi Sharma"
                  autoComplete="name"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label="Mobile Phone"
                  placeholder="10-digit number"
                  type="tel"
                  autoComplete="tel"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Street Address / Flat No."
                    placeholder="House number, apartment, street"
                    autoComplete="address-line1"
                    error={errors.line1?.message}
                    {...register('line1')}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Apartment, suite, landmark (Optional)"
                    placeholder="Landmark or area"
                    autoComplete="address-line2"
                    error={errors.line2?.message}
                    {...register('line2')}
                  />
                </div>
                <Input label="City" placeholder="City" autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
                <Input label="State" placeholder="State" autoComplete="address-level1" error={errors.state?.message} {...register('state')} />
                <Input
                  label="PIN Code"
                  placeholder="6-digit PIN"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  error={errors.postalCode?.message}
                  {...register('postalCode')}
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                <h2 className="text-base font-black uppercase tracking-tight text-[#111111]">
                  2. CHOOSE PAYMENT METHOD
                </h2>
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-[#111111]">
                  <ShieldCheck size={14} />
                  <span>100% SECURE</span>
                </div>
              </div>


              {/* OPTION 1: UPI APPS (PhonePe, Google Pay, Paytm, UPI) */}
              <div
                className={`rounded-xl border transition-all ${paymentMethod === 'upi'
                  ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                  : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50'
                  } p-4`}
              >
                <div
                  className="flex items-start justify-between cursor-pointer"
                  onClick={() => setPaymentMethod('upi')}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-[#111111] mt-1"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black uppercase tracking-tight text-[#111111]">Instant UPI Payment</span>
                        <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          RECOMMENDED
                        </span>
                        <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-0.5">
                          <BadgePercent size={9} /> SAVE {prepaidDiscountPct}%
                        </span>
                      </div>
                      <p className="text-xs text-[#737373] mt-1">
                        Direct payment via your preferred UPI app. Instant refund & zero convenience fee.
                      </p>
                      {prepaidDiscount > 0 && paymentMethod === 'upi' && (
                        <p className="text-xs font-mono font-black text-[#111111] mt-1">
                          You save ₹{prepaidDiscount} with prepaid payment!
                        </p>
                      )}
                    </div>
                  </div>
                  <Zap size={18} className="text-[#111111] shrink-0" />
                </div>

                {/* Branded UPI Apps Grid */}
                <div className="mt-4 pt-3 border-t border-[#E5E5E5]">
                  <span className="font-mono text-[10px] font-black uppercase text-[#111111] block mb-2.5">
                    SELECT PAYMENT APP:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {/* PhonePe */}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('upi');
                        setSelectedUpiApp('phonepe');
                      }}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${paymentMethod === 'upi' && selectedUpiApp === 'phonepe'
                        ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50 hover:bg-[#FAFAFA]'
                        }`}
                    >
                      {paymentMethod === 'upi' && selectedUpiApp === 'phonepe' && (
                        <CheckCircle2 size={13} className="absolute top-1.5 right-1.5 text-[#5F259F]" />
                      )}
                      <PhonePeIcon className="w-8 h-8" />
                      <span className="text-xs font-black uppercase tracking-tight text-[#111111] mt-1.5">PhonePe</span>
                      <span className="text-[9px] font-mono text-[#737373]">Direct</span>
                    </button>

                    {/* Google Pay */}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('upi');
                        setSelectedUpiApp('gpay');
                      }}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${paymentMethod === 'upi' && selectedUpiApp === 'gpay'
                        ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50 hover:bg-[#FAFAFA]'
                        }`}
                    >
                      {paymentMethod === 'upi' && selectedUpiApp === 'gpay' && (
                        <CheckCircle2 size={13} className="absolute top-1.5 right-1.5 text-[#4285F4]" />
                      )}
                      <GooglePayIcon className="w-8 h-8" />
                      <span className="text-xs font-black uppercase tracking-tight text-[#111111] mt-1.5">Google Pay</span>
                      <span className="text-[9px] font-mono text-[#737373]">GPay UPI</span>
                    </button>

                    {/* Paytm */}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('upi');
                        setSelectedUpiApp('paytm');
                      }}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${paymentMethod === 'upi' && selectedUpiApp === 'paytm'
                        ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50 hover:bg-[#FAFAFA]'
                        }`}
                    >
                      {paymentMethod === 'upi' && selectedUpiApp === 'paytm' && (
                        <CheckCircle2 size={13} className="absolute top-1.5 right-1.5 text-[#002970]" />
                      )}
                      <PaytmIcon className="h-8 w-14" />
                      <span className="text-xs font-black uppercase tracking-tight text-[#111111] mt-1.5">Paytm</span>
                      <span className="text-[9px] font-mono text-[#737373]">UPI / Wallet</span>
                    </button>

                    {/* Any UPI / QR */}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('upi');
                        setSelectedUpiApp('any');
                      }}
                      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${paymentMethod === 'upi' && selectedUpiApp === 'any'
                        ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50 hover:bg-[#FAFAFA]'
                        }`}
                    >
                      {paymentMethod === 'upi' && selectedUpiApp === 'any' && (
                        <CheckCircle2 size={13} className="absolute top-1.5 right-1.5 text-[#111111]" />
                      )}
                      <UpiIcon className="h-8 w-14" />
                      <span className="text-xs font-black uppercase tracking-tight text-[#111111] mt-1.5">Any UPI</span>
                      <span className="text-[9px] font-mono text-[#737373]">Scan / ID</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* OPTION 2: CARDS / NETBANKING */}
              <div
                className={`rounded-xl border transition-all cursor-pointer ${paymentMethod === 'cards'
                  ? 'border-[#111111] bg-[#FAFAFA] ring-1 ring-[#111111]'
                  : 'border-[#E5E5E5] bg-white hover:border-[#111111]/50'
                  } p-4`}
                onClick={() => setPaymentMethod('cards')}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cards"
                      checked={paymentMethod === 'cards'}
                      onChange={() => setPaymentMethod('cards')}
                      className="accent-[#111111] mt-1"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black uppercase tracking-tight text-[#111111]">Cards & NetBanking</span>
                        <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-0.5">
                          <BadgePercent size={9} /> SAVE {prepaidDiscountPct}%
                        </span>
                      </div>
                      <p className="text-xs text-[#737373] mt-1">
                        Visa, Mastercard, RuPay, Maestro & all major Indian banks.
                      </p>
                      {prepaidDiscount > 0 && paymentMethod === 'cards' && (
                        <p className="text-xs font-mono font-black text-[#111111] mt-1">
                          You save ₹{prepaidDiscount} with prepaid payment!
                        </p>
                      )}
                    </div>
                  </div>
                  <CreditCard size={18} className="text-[#737373] shrink-0" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary (5 cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-6 rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                <h2 className="text-base font-black uppercase tracking-tight text-[#111111]">ORDER SUMMARY</h2>
                <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  PAYMENT
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1 divide-y divide-[#111111]/10">
                {cart.items.map((item: any) => {
                  const meta = getCartItemMeta(
                    item.variantId || item.variant_id || item.variant?.id || item.id,
                    item.product?.title || item.productTitle,
                    item.product?.slug,
                  );
                  const title = item.product?.title || item.productTitle || meta?.title || 'Garment';
                  const size = item.variant?.size || meta?.size || '';
                  const rawImg =
                    item.customization?.previewKey ||
                    item.customization?.preview_key ||
                    item.customization?.preview_url ||
                    item.image ||
                    item.imageUrl ||
                    item.image_url ||
                    item.product?.primaryImage ||
                    item.product?.primary_image ||
                    item.product?.image ||
                    item.product?.imageUrl ||
                    item.product?.image_url ||
                    item.product?.images?.[0]?.url ||
                    item.product?.images?.[0]?.object_key ||
                    item.product?.images?.[0] ||
                    item.variant?.image ||
                    item.variant?.imageUrl ||
                    item.variant?.image_url ||
                    item.variant?.product?.primaryImage ||
                    item.variant?.product?.primary_image ||
                    item.variant?.product?.imageUrl ||
                    item.variant?.product?.image_url ||
                    item.variant?.product?.images?.[0]?.url ||
                    item.variant?.product?.images?.[0]?.object_key ||
                    item.variant?.product?.images?.[0] ||
                    meta?.image;
                  const imageUrl = rawImg
                    ? resolveImageUrl(
                      typeof rawImg === 'string'
                        ? rawImg
                        : rawImg.url || rawImg.object_key || rawImg.src || '',
                    )
                    : '';
                  const itemPrice =
                    item.total ??
                    (item.unitPrice
                      ? item.unitPrice * item.quantity
                      : item.price
                        ? item.price * item.quantity
                        : item.total_price ??
                        (item.unit_price
                          ? item.unit_price * item.quantity
                          : meta?.price
                            ? meta.price * item.quantity
                            : 0));

                  return (
                    <div key={item.id} className="pt-3 first:pt-0 flex gap-3 text-left">
                      <div className="h-14 w-14 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center shrink-0 overflow-hidden relative">
                        {imageUrl ? (
                          <img loading="lazy" decoding="async"
                            src={imageUrl}
                            alt={title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                              const fallback = (e.target as HTMLElement).nextElementSibling;
                              if (fallback) (fallback as HTMLElement).style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <span
                          className="font-heading font-black text-xs text-[#737373] flex items-center justify-center"
                          style={{ display: imageUrl ? 'none' : 'flex' }}
                        >
                          BGO
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black uppercase tracking-tight text-[#111111] truncate">{title}</h4>
                        <span className="text-[10px] font-mono text-[#737373] block">
                          Size: {size || 'M'} • Qty: {item.quantity}
                        </span>
                        {item.customization && (
                          <span className="inline-flex items-center gap-1 mt-0.5 rounded-full bg-[#111111] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                            <Sparkles size={8} />
                            <span>CUSTOM</span>
                          </span>
                        )}
                        <div className="text-xs font-mono font-black text-[#111111] mt-0.5">
                          ₹{Number(itemPrice || 0).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Spin Wheel & Rewards Confirmation */}
              {user && rewardsProfile && (
                <div className="border-t border-[#E5E5E5] pt-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-[#737373]">
                      <Gift size={12} className="text-[#171717]" />
                      <span>Spin Wheel &amp; Rewards</span>
                    </span>
                    <Link
                      to="/game"
                      className="text-[10px] font-mono font-semibold text-[#171717] hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>{rewardsProfile.lastSpin ? 'Spin Hub' : 'Play Spin Wheel'}</span>
                      <ArrowUpRight size={11} />
                    </Link>
                  </div>

                  {rewardsProfile.lastSpin ? (
                    <div className="p-3 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#171717]">
                          Spin Result: {rewardsProfile.lastSpin.label}
                        </span>
                        {rewardsProfile.lastSpin.couponCode &&
                        activeCoupon?.code === rewardsProfile.lastSpin.couponCode ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#171717] text-white text-[9px] font-mono font-semibold">
                            Confirmed on Order
                          </span>
                        ) : null}
                      </div>
                      <p className="m-0 text-[10px] text-[#737373] leading-relaxed">
                        {rewardsProfile.lastSpin.message}
                      </p>
                    </div>
                  ) : rewardsProfile.coins >= rewardsProfile.spinCost ? (
                    <div className="p-3 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#171717]">
                        You have {rewardsProfile.coins} Coins — claim your Signup Spin!
                      </span>
                      <Link
                        to="/game"
                        className="px-3 py-1 rounded-full bg-[#171717] text-white text-[10px] font-medium shrink-0"
                      >
                        Spin Now
                      </Link>
                    </div>
                  ) : null}

                  {unusedRewardCoupons.length > 0 && (
                    <div className="space-y-1.5">
                      {unusedRewardCoupons.slice(0, 3).map((rc) => {
                        const isApplied = activeCoupon?.code === rc.code;
                        return (
                          <div
                            key={rc.id}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                              isApplied
                                ? 'bg-[#171717] text-white border-[#171717]'
                                : 'bg-[#FAFAFA] text-[#171717] border-[#E5E5E5]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-mono text-[11px] font-bold truncate">
                                {rc.code}
                              </div>
                              <div
                                className={`text-[10px] truncate ${
                                  isApplied ? 'text-[#D4D4D4]' : 'text-[#737373]'
                                }`}
                              >
                                {rc.label}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isValidatingCoupon || isApplied}
                              onClick={() => applyCouponCode(rc.code, false)}
                              className={`px-3 py-1 rounded-full text-[10px] font-semibold shrink-0 cursor-pointer ${
                                isApplied
                                  ? 'bg-white text-[#171717]'
                                  : 'bg-[#171717] text-white hover:bg-[#333333]'
                              }`}
                            >
                              {isApplied ? 'Confirmed ✓' : 'Confirm'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Promo Code Input Box */}
              <div className="border-t border-[#E5E5E5] pt-3">
                {activeCoupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F3F3F3] border border-[#E5E5E5] font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <Tag size={14} className="text-[#171717]" />
                      <span className="font-black text-[#171717]">{activeCoupon.code}</span>
                      <span className="text-[10px] text-[#737373]">(-₹{activeCoupon.discount})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-[10px] text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo Code (BINGOOO10)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="rounded-xl py-2 px-3 text-xs font-semibold uppercase flex-1 border border-[#E5E5E5] bg-[#FAFAFA] focus:border-[#111111] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="btn-secondary py-1.5 px-3 text-xs font-mono font-bold shrink-0 disabled:opacity-50"
                    >
                      {isValidatingCoupon ? 'Checking...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Calculations Breakdown */}
              <div className="space-y-2 border-t border-[#E5E5E5] pt-4 text-xs">
                <div className="flex justify-between text-[#737373]">
                  <span>SUBTOTAL</span>
                  <span className="font-black text-[#111111]">₹{subtotal}</span>
                </div>

                {/* Coupon Discount Line */}
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-[#171717] font-bold bg-[#F3F3F3] px-2.5 py-1.5 rounded-lg border border-[#E5E5E5]">
                    <span className="flex items-center gap-1">
                      <Tag size={13} />
                      VOUCHER DISCOUNT ({activeCoupon?.code})
                    </span>
                    <span>−₹{couponDiscount}</span>
                  </div>
                )}

                {/* Prepaid Discount Line */}
                {prepaidDiscount > 0 && (
                  <div className="flex justify-between text-[#171717] font-bold bg-[#F3F3F3] px-2.5 py-1.5 rounded-lg border border-[#E5E5E5]">
                    <span className="flex items-center gap-1">
                      <BadgePercent size={13} />
                      PREPAID DISCOUNT ({prepaidDiscountPct}%)
                    </span>
                    <span>−₹{prepaidDiscount}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#737373]">
                  <span>DELIVERY / SHIPPING</span>
                  <span className="font-bold text-[#111111]">FREE</span>
                </div>

                <div className="border-t border-[#E5E5E5] pt-3 flex justify-between items-baseline font-bold text-[#111111]">
                  <span className="text-sm">TOTAL AMOUNT</span>
                  <span className="text-2xl text-[#111111]">₹{total}</span>
                </div>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full min-h-[52px] rounded-full bg-[#111111] text-white text-sm font-semibold tracking-wide shadow-sm hover:bg-[#262626] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
              >
                {isProcessing
                  ? 'SECURING ORDER...'
                  : paymentMethod === 'upi'
                    ? `PAY ₹${total} VIA ${selectedUpiApp === 'phonepe'
                      ? 'PHONEPE'
                      : selectedUpiApp === 'gpay'
                        ? 'GOOGLE PAY'
                        : selectedUpiApp === 'paytm'
                          ? 'PAYTM'
                          : 'UPI'
                    }`
                    : `PAY ₹${total} VIA CARDS / NETBANKING`}
              </button>

              <div className="flex items-center justify-center gap-2 font-mono text-[9px] font-black uppercase text-[#737373]">
                <ShieldCheck size={14} className="text-[#111111]" />
                <span>30-DAY EASY RETURNS • 100% COMBED COTTON</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

