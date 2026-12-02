import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  RotateCcw,
  Truck,
  Sparkles,
  LoaderCircle,
  Heart,
  Lock,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useToast } from '../components/ui/ToastContext';
import { api } from '../lib/api/client';
import { useQuery } from '@tanstack/react-query';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { CartItemSkeleton } from '../components/ui/Skeleton';
import { resolveImageUrl } from '../lib/utils';
import { getCartItemMeta } from '../lib/cartMeta';
import { ProductPlaceholder } from '../components/ui/ProductPlaceholder';

export function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart, isLoading } = useCart();
  const { toggleWishlist, wishlist } = useWishlist();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponStatus, setCouponStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  // Recommendations query
  const { data: recProducts } = useQuery({
    queryKey: ['cart-recommendations'],
    queryFn: () => api.get<{ data: any[] }>('/products', { limit: 4 }),
  });

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = Math.max(0, subtotal - discount);

  const handleQtyChange = (id: string, currentQty: number, delta: number) => {
    triggerHaptic('light');
    const nextQty = currentQty + delta;
    if (nextQty <= 0) {
      removeItem(id);
    } else {
      updateQuantity(id, nextQty);
    }
  };

  const handleRemove = (id: string) => {
    triggerHaptic('light');
    removeItem(id);
    toast({
      title: 'Item removed',
      description: 'Garment removed from your cart.',
      variant: 'info',
    });
  };

  const handleClearCart = () => {
    if (window.confirm('Remove all items from your cart?')) {
      triggerHaptic('warning');
      clearCart();
      setAppliedCoupon(null);
      setCouponCode('');
      setCouponStatus({ type: 'idle', message: '' });
      toast({
        title: 'Cart cleared',
        description: 'All items have been removed.',
        variant: 'info',
      });
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setValidatingCoupon(true);
    setCouponStatus({ type: 'idle', message: '' });

    try {
      const res = await api.post<any>('/coupons/validate', {
        code,
        orderSubtotal: subtotal,
      });
      const validCode = res.code || res.coupon?.code || code;
      const discount = Number(res.discountAmount ?? res.discount ?? 0);
      setAppliedCoupon({ code: validCode, discount });
      setCouponStatus({
        type: 'success',
        message: `Coupon "${validCode}" applied successfully!`,
      });
      toast({
        title: 'Coupon applied!',
        description: `You saved ₹${discount} with code ${validCode}`,
        variant: 'success',
      });
      triggerHaptic('success');
    } catch (err: any) {
      // Demo fallback if backend coupon validation is not live
      if (code === 'BINGOOO10' || code === 'WELCOME10') {
        const demoDiscount = Math.min(500, Math.round(subtotal * 0.10));
        setAppliedCoupon({ code, discount: demoDiscount });
        setCouponStatus({
          type: 'success',
          message: `Coupon applied successfully — ₹${demoDiscount} saved!`,
        });
        toast({
          title: 'Coupon applied!',
          description: `₹${demoDiscount} discount applied to your order.`,
          variant: 'success',
        });
        triggerHaptic('success');
      } else {
        setCouponStatus({
          type: 'error',
          message: err.message || `Code "${code}" is invalid or expired. Try BINGOOO10.`,
        });
        toast({
          title: 'Invalid coupon',
          description: err.message || 'Coupon code could not be applied.',
          variant: 'danger',
        });
        triggerHaptic('warning');
      }
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    triggerHaptic('medium');
    navigate('/checkout', {
      state: { couponCode: appliedCoupon?.code },
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-[#FFFFFF] text-[#737373]">
        <LoaderCircle size={28} className="animate-spin text-[#111111]" />
        <p className="font-sans text-sm font-semibold text-[#111111]">Loading your shopping bag...</p>
      </div>
    );
  }

  return (
    <main className="w-full bg-[#FFFFFF] text-[#111111] font-sans antialiased min-h-screen">
      <SEO
        title="Cart — BINGOOO"
        description="Review your Bingooo cart and proceed securely to checkout."
        noindex={true}
      />

      {/* =========================================================
           CART HERO (STORYBOOK EDITORIAL HERO)
      ========================================================= */}
      <section className="relative overflow-hidden flex items-center bg-[#FAFAFA] border-b border-[#E5E5E5]">
        <div className="container-bingooo relative z-10 py-10 sm:py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#111111] shadow-xs mb-4">
            <span className="w-2 h-2 rounded-full bg-[#111111]" />
            <span>01 // Shopping Bag</span>
          </div>

          <h1 className="m-0 font-heading font-bold tracking-tight text-[clamp(44px,7vw,78px)] leading-[1.02] select-none text-[#111111]">
            Your Bag
          </h1>

          <p className="mt-3 text-xs sm:text-sm font-semibold tracking-wider text-[#525252]">
            {items.length} {items.length === 1 ? 'Garment Selected' : 'Garments Selected'} • Heavyweight Archive
          </p>
        </div>
      </section>

      {/* =========================================================
           MAIN CART CONTAINER
      ========================================================= */}
      <div className="container-bingooo">
        {/* Breadcrumb */}
        <div className="pt-5 pb-3 flex items-center gap-2 text-xs font-semibold text-[#737373]">
          <Link to="/" className="py-1.5 hover:text-[#111111] transition-colors">Home</Link>
          <span>/</span>
          <span className="text-[#111111] font-bold">Bag ({items.length})</span>
        </div>

        {/* Cart Section */}
        <section className="pt-2 pb-20">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.75fr)] gap-8 lg:gap-12 items-start">
              <div className="space-y-4">
                <div className="h-6 w-36 rounded-lg bg-white border border-[#E5E5E5] animate-pulse" />
                <CartItemSkeleton />
                <CartItemSkeleton />
              </div>
              <div className="p-6 rounded-2xl border border-[#E5E5E5] bg-white shadow-sm space-y-4">
                <div className="h-5 w-28 bg-[#F5F5F5] animate-pulse rounded" />
                <div className="h-4 w-full bg-[#F5F5F5] animate-pulse rounded" />
                <div className="h-10 w-full bg-[#F5F5F5] animate-pulse rounded-full" />
              </div>
            </div>
          ) : items.length === 0 ? (
            /* ================= EMPTY CART STATE ================= */
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-8 sm:p-14 text-center shadow-sm my-8 max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] mx-auto flex items-center justify-center mb-6">
                <ShoppingBag size={28} className="text-[#111111]" />
              </div>
              <div className="inline-block rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-3">
                Empty Bag
              </div>
              <h2 className="font-heading font-bold tracking-tight text-3xl sm:text-4xl mb-3 text-[#111111]">
                Your Bag is Empty.
              </h2>
              <p className="max-w-[380px] mx-auto text-[#525252] text-sm leading-relaxed mb-8">
                Your wardrobe awaits heavyweight essentials. Explore the catalog or craft your bespoke piece.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/shop"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-bold text-xs tracking-wider shadow-sm transition-all"
                >
                  <ShoppingBag size={15} />
                  <span>Shop Catalog</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/customize"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-white text-[#111111] border border-[#E5E5E5] hover:border-[#111111] font-bold text-xs tracking-wider shadow-xs transition-all"
                >
                  <Sparkles size={15} className="text-[#111111]" />
                  <span>Custom Studio</span>
                </Link>
              </div>
            </div>
          ) : (
            /* ================= CART LAYOUT ================= */
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.75fr)] gap-8 lg:gap-12 items-start">
              {/* Left: Cart Items List */}
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-5">
                  <h2 className="font-heading font-bold tracking-tight text-2xl sm:text-3xl text-[#111111]">
                    Bag Contents ({items.length})
                  </h2>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                    All Heavyweight
                  </span>
                </div>

                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {items.map((item: any) => {
                      const meta = getCartItemMeta(
                        item.variantId || item.variant_id || item.variant?.id || item.id,
                        item.product?.title || item.productTitle,
                        item.product?.slug
                      );
                      const productTitle = item.product?.title || item.productTitle || meta?.title || 'Bingooo Garment';
                      const productSlug = item.product?.slug || meta?.slug || '';
                      const rawCategory = item.product?.category?.name || item.product?.category || meta?.category || '';
                      const category = (typeof rawCategory === 'string' && rawCategory.trim()) ? rawCategory.trim() : 'APPAREL';

                      const variantColor = item.variant?.color || meta?.color || '';
                      const variantSize = item.variant?.size || meta?.size || '';
                      const gsm = item.product?.fabricWeight || (item.product?.gsm ? `${item.product.gsm} GSM` : '') || meta?.gsm || '';

                      const rawImg =
                        item.image ||
                        item.imageUrl ||
                        item.product?.images?.[0]?.url ||
                        item.product?.images?.[0] ||
                        meta?.image;
                      const imageUrl = rawImg
                        ? resolveImageUrl(typeof rawImg === 'string' ? rawImg : rawImg.url || rawImg.object_key)
                        : '';

                      const attributes = [variantColor, variantSize, gsm].filter(Boolean);

                      return (
                        <m.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0, transition: { duration: 0.18 } }}
                          className="rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:p-5 shadow-sm grid grid-cols-[88px_1fr] sm:grid-cols-[104px_1fr_auto] gap-4 sm:gap-5 items-center relative"
                        >
                          {/* Product Image */}
                          <div className="w-[88px] h-[110px] sm:w-[104px] sm:h-[130px] rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] overflow-hidden shrink-0 relative flex items-center justify-center">
                            {imageUrl ? (
                              productSlug ? (
                                <Link to={`/product/${productSlug}`} className="block w-full h-full">
                                  <img src={imageUrl} alt={productTitle} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                                </Link>
                              ) : (
                                <img src={imageUrl} alt={productTitle} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                              )
                            ) : (
                              <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center bg-[#F5F5F5]">
                                <span className="font-heading font-black text-base tracking-widest text-[#111111]">B.</span>
                                <span className="text-[8px] font-mono text-[#737373] uppercase tracking-wider mt-0.5 line-clamp-1">
                                  {category}
                                </span>
                              </div>
                            )}
                            {item.customization && (
                              <span className="absolute bottom-1.5 right-1.5 rounded-full bg-[#111111] px-2 py-0.5 text-[8px] font-bold uppercase text-white">
                                CUSTOM
                              </span>
                            )}
                          </div>

                          {/* Product Info */}
                          <div className="min-w-0 pr-6 sm:pr-0">
                            <div className="inline-block rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                              {category}
                            </div>

                            {productSlug ? (
                              <Link to={`/product/${productSlug}`}>
                                <h3 className="m-0 text-sm sm:text-base font-bold text-[#111111] hover:text-[#111111] transition-colors line-clamp-1 mb-1.5">
                                  {productTitle}
                                </h3>
                              </Link>
                            ) : (
                              <h3 className="m-0 text-sm sm:text-base font-bold text-[#111111] line-clamp-1 mb-1.5">
                                {productTitle}
                              </h3>
                            )}

                            {attributes.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#525252] mb-2">
                                {attributes.map((attr, idx) => (
                                  <span key={idx} className="flex items-center gap-1">
                                    <span className="rounded-full border border-[#E5E5E5] px-2 py-0.5 bg-[#FAFAFA] text-[11px]">{attr}</span>
                                  </span>
                                ))}
                              </div>
                            )}

                            {item.customization && (
                              <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#111111] uppercase">
                                <Sparkles size={11} />
                                <span>Bespoke Print Applied</span>
                              </div>
                            )}

                            {/* Mobile Price & Stepper Row */}
                            <div className="flex sm:hidden items-center justify-between gap-3 mt-3 pt-2 border-t border-[#E5E5E5]">
                              <div className="font-mono text-sm font-bold text-[#111111]">
                                ₹{(item.total || (item.unitPrice * item.quantity)).toLocaleString('en-IN')}
                              </div>

                              {/* Mobile Stepper */}
                              <div className="flex items-center rounded-full border border-[#E5E5E5] bg-white overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                                  className="w-7 h-7 text-xs font-bold grid place-items-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  −
                                </button>
                                <span className="w-6 text-center font-mono text-[11px] font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                                  className="w-7 h-7 text-xs font-bold grid place-items-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Desktop Price & Stepper Column */}
                          <div className="hidden sm:flex flex-col items-end gap-3 shrink-0">
                            <div className="font-mono text-base font-bold text-[#111111]">
                              ₹{(item.total || (item.unitPrice * item.quantity)).toLocaleString('en-IN')}
                            </div>

                            {/* Desktop Stepper */}
                            <div className="flex items-center rounded-full border border-[#E5E5E5] bg-white overflow-hidden">
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                                className="w-8 h-8 text-sm font-bold grid place-items-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span className="w-8 text-center font-mono text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                                className="w-8 h-8 text-sm font-bold grid place-items-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Remove Button */}
                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="w-7 h-7 rounded-full border border-[#E5E5E5] bg-white text-[#737373] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-all grid place-items-center cursor-pointer absolute top-3 right-3 sm:static"
                            aria-label="Remove product"
                            title="Remove from bag"
                          >
                            <span className="font-bold text-sm leading-none">×</span>
                          </button>
                        </m.article>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Bottom Actions */}
                <div className="flex justify-between items-center pt-5 border-t border-[#E5E5E5] mt-6">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-white text-xs font-bold text-[#111111] hover:border-[#111111] transition-all shadow-xs"
                  >
                    ← Continue Browsing
                  </Link>

                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-white text-[#737373] hover:text-[#111111] hover:border-[#111111] text-xs font-bold transition-all cursor-pointer"
                  >
                    Clear Bag
                  </button>
                </div>
              </div>

              {/* Right: Editorial Order Summary */}
              <aside className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm lg:sticky lg:top-24">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <h2 className="m-0 font-heading font-bold tracking-tight text-2xl text-[#111111]">
                    Order Summary
                  </h2>
                  <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
                    Step 01
                  </span>
                </div>

                <div className="divide-y divide-[#E5E5E5] text-xs py-2">
                  <div className="flex justify-between items-center py-2.5">
                    <span className="font-semibold text-[#737373] uppercase">Subtotal</span>
                    <span className="font-bold font-mono text-sm text-[#111111]">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between items-center py-2.5 text-[#111111]">
                      <span className="font-bold uppercase">Coupon ({appliedCoupon?.code})</span>
                      <span className="font-bold font-mono text-sm">
                        -₹{discount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center py-2.5 text-[#111111]">
                    <span className="font-semibold text-[#737373] uppercase">Delivery</span>
                    <span className="font-bold text-[11px] uppercase bg-[#E6F0F2] text-[#111111] px-2.5 py-0.5 rounded-full">
                      Free Across India
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-[#E5E5E5] pt-4 mt-1 flex justify-between items-baseline">
                  <div>
                    <span className="text-sm font-bold uppercase tracking-tight block text-[#111111]">Total Amount</span>
                    <span className="text-[10px] text-[#737373]">Incl. of all applicable taxes</span>
                  </div>
                  <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Coupon Code */}
                <div className="mt-6 pt-5 border-t border-[#E5E5E5]">
                  <label htmlFor="couponCodeInput" className="block text-xs font-bold mb-2 text-[#111111]">
                    Promo Code / Voucher
                  </label>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      id="couponCodeInput"
                      type="text"
                      placeholder="ENTER CODE"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 h-11 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 outline-none font-mono text-xs font-bold uppercase focus:bg-white focus:border-[#111111] transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={validatingCoupon}
                      className="px-5 h-11 rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-xs font-bold tracking-wider transition-all cursor-pointer disabled:opacity-50"
                    >
                      {validatingCoupon ? '...' : 'Apply'}
                    </button>
                  </form>

                  {couponStatus.type !== 'idle' && (
                    <div
                      className={`mt-2.5 p-2.5 rounded-xl border text-xs font-semibold ${couponStatus.type === 'success'
                        ? 'bg-[#111111] border-[#E5E5E5] text-[#111111]'
                        : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                    >
                      {couponStatus.message}
                    </div>
                  )}
                </div>

                {/* 5% Prepaid Online Perk */}
                <div className="mt-4 p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#111111] text-white grid place-items-center shrink-0 font-mono font-bold text-xs">
                    5%
                  </div>
                  <div>
                    <span className="font-bold uppercase tracking-wide block text-[11px] text-[#111111]">
                      Prepaid Online Discount
                    </span>
                    <span className="text-xs text-[#525252] leading-snug">
                      Save extra <strong>5% (₹{Math.round(total * 0.05)})</strong> automatically at checkout via UPI or Card.
                    </span>
                  </div>
                </div>

                {/* Proceed to Checkout CTA */}
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="w-full min-h-[50px] mt-5 rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-bold tracking-wider shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2 group"
                >
                  <Lock size={14} />
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                {/* Assurances */}
                <div className="mt-6 pt-5 border-t border-[#E5E5E5] space-y-2">
                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                    <Truck size={15} className="text-[#111111] shrink-0" />
                    <span className="text-[11px] font-semibold text-[#111111]">
                      Fast Pan-India Dispatch (24–48 hrs)
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                    <RotateCcw size={15} className="text-[#111111] shrink-0" />
                    <span className="text-[11px] font-semibold text-[#111111]">
                      7-Day Hassle-Free Exchange / Returns
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                    <ShieldCheck size={15} className="text-[#111111] shrink-0" />
                    <span className="text-[11px] font-semibold text-[#111111]">
                      100% Encrypted Prepaid Checkout
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </div>

      {/* =========================================================
           SERVICE STRIP
      ========================================================= */}
      <div className="border-y border-[#E5E5E5] bg-[#FAFAFA] py-8">
        <div className="container-bingooo grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white shadow-xs flex items-center gap-3">
            <Truck size={22} className="text-[#111111] shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#111111]">Express Dispatch</div>
              <div className="text-[11px] text-[#737373]">48h Hub Turnaround</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white shadow-xs flex items-center gap-3">
            <RotateCcw size={22} className="text-[#111111] shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#111111]">Easy Returns</div>
              <div className="text-[11px] text-[#737373]">Doorstep Pickup</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white shadow-xs flex items-center gap-3">
            <ShieldCheck size={22} className="text-[#111111] shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#111111]">Authentic 240+ GSM</div>
              <div className="text-[11px] text-[#737373]">Combed Cotton</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E5E5E5] bg-white shadow-xs flex items-center gap-3">
            <Lock size={22} className="text-[#111111] shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#111111]">Secure Payment</div>
              <div className="text-[11px] text-[#737373]">UPI • Cards • NetBanking</div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
           RECOMMENDATIONS
      ========================================================= */}
      {(() => {
        const liveList = Array.isArray(recProducts) ? recProducts : recProducts?.data;
        if (!liveList || liveList.length === 0) return null;
        return (
          <section className="py-14 sm:py-20">
            <div className="container-bingooo">
              <div className="flex justify-between items-end mb-6 pb-3 border-b border-[#E5E5E5]">
                <div>
                  <div className="inline-block rounded-full border border-[#E5E5E5] bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111] mb-2">
                    Catalog Picks
                  </div>
                  <h2 className="m-0 font-heading font-bold tracking-tight text-3xl sm:text-4xl text-[#111111]">
                    Complete the Look.
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="px-5 py-2.5 rounded-full border border-[#E5E5E5] bg-white text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-all"
                >
                  Explore All →
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {liveList.slice(0, 4).map((prod: any) => {
                  const inWish = wishlist?.some((w: any) => w.productId === prod.id);
                  const rawImg = prod.images?.[0]?.url || prod.imageUrl || '';
                  const img = resolveImageUrl(rawImg);

                  return (
                    <article
                      key={prod.id}
                      className="rounded-xl border border-[#E5E5E5] bg-white p-3 hover:border-[#111111] transition-all relative flex flex-col justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => toggleWishlist(prod.id, inWish)}
                        aria-label={inWish ? 'Remove from wishlist' : 'Add to wishlist'}
                        className="absolute top-5 right-5 z-10 w-8 h-8 rounded-full border border-[#E5E5E5] bg-white grid place-items-center transition-colors cursor-pointer text-[#111111] hover:border-[#111111]"
                      >
                        <Heart size={14} fill={inWish ? '#111111' : 'none'} />
                      </button>

                      <Link to={`/product/${prod.slug}`} className="block rounded-lg bg-[#F5F5F5] overflow-hidden mb-3 aspect-[4/5]">
                        {img ? (
                          <img
                            src={img}
                            alt={prod.title}
                            className="h-full w-full object-contain p-2 hover:scale-[1.03] transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <ProductPlaceholder name={prod.title} />
                        )}
                      </Link>

                      <div className="px-1">
                        <Link to={`/product/${prod.slug}`}>
                          <h3 className="m-0 text-xs sm:text-sm font-semibold text-[#111111] truncate mb-1">
                            {prod.title}
                          </h3>
                        </Link>
                        <div className="font-mono text-xs sm:text-sm font-bold text-[#111111]">
                          ₹{Number(prod.base_price || 699).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}
    </main>
  );
}

export default CartPage;
