import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { Drawer } from '../ui/Drawer';
import { useCartStore } from '../../store/cart';
import { useCart } from '../../hooks/useCart';
import { triggerHaptic } from '../../lib/native/capacitorBridge';
import { getCartItemMeta } from '../../lib/cartMeta';
import { resolveImageUrl } from '../../lib/utils';

export function CartDrawer() {
  const { drawerOpen, closeDrawer } = useCartStore();
  const { cart, updateQuantity, removeItem, isLoading } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    triggerHaptic('medium');
    closeDrawer();
    navigate('/checkout');
  };

  const subtotal = cart?.subtotal || 0;
  const total = Math.max(0, subtotal);
  const items = cart?.items || [];

  return (
    <Drawer
      isOpen={drawerOpen}
      onClose={closeDrawer}
      position="right"
      size="md"
      className="!bg-[#FAF6EE] border-l border-[#DDD3C5] font-sans text-[#171717]"
    >
      <div className="flex h-full flex-col justify-between">
        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between border-b border-[#DDD3C5] px-6 py-5 bg-[#FAF6EE] shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="m-0 font-script text-[24px] text-[#0F3540] leading-none">
              Your Cart
            </h2>
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#0F3540] text-white font-mono text-[10px] font-bold">
              {items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              closeDrawer();
            }}
            className="w-8 h-8 rounded-full grid place-items-center bg-white border border-[#DDD3C5] hover:bg-[#0F3540] hover:text-white hover:border-[#0F3540] transition-colors cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X size={15} />
          </button>
        </div>

        {/* ================= ITEM LIST ================= */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#DDD3C5]">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-xs font-medium text-[#6F6A63]">
              Loading cart...
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-20 text-center">
              <span className="w-12 h-12 rounded-full border border-[#DDD3C5] flex items-center justify-center text-xs font-bold font-mono mb-4 bg-white shadow-xs text-[#0F3540]">
                00
              </span>
              <h3 className="font-script text-[28px] text-[#0F3540] mb-2">
                Your Cart is Empty
              </h3>
              <p className="text-[13px] text-[#6F6A63] max-w-[240px] leading-relaxed mb-6 font-medium">
                Nothing here yet. Find garments engineered to define you.
              </p>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  closeDrawer();
                  navigate('/shop');
                }}
                className="inline-flex h-11 rounded-full items-center px-6 bg-[#0F3540] text-white text-xs font-bold tracking-wider hover:bg-[#0B2831] shadow-sm transition-all cursor-pointer"
              >
                Explore Collection →
              </button>
            </div>
          ) : (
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
                  <m.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0, transition: { duration: 0.18 } }}
                    className="overflow-hidden"
                  >
                    <div className="flex gap-4 py-4.5">
                      {/* Image Thumbnail */}
                      <div className="relative h-[105px] w-[82px] shrink-0 overflow-hidden rounded-xl bg-[#EDE0CC] border border-[#DDD3C5] shadow-xs flex items-center justify-center">
                        {imageUrl ? (
                          productSlug ? (
                            <Link
                              to={`/product/${productSlug}`}
                              onClick={closeDrawer}
                              className="block w-full h-full"
                            >
                              <img loading="lazy" decoding="async"
                                src={imageUrl}
                                alt={productTitle}
                                className="h-full w-full object-cover"
                              />
                            </Link>
                          ) : (
                            <img loading="lazy" decoding="async"
                              src={imageUrl}
                              alt={productTitle}
                              className="h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center bg-[#EDE0CC]">
                            <span className="font-heading font-black text-sm tracking-widest text-[#E6321C]">B.</span>
                            <span className="text-[7px] font-mono text-[#6F6A63] uppercase tracking-wider mt-0.5 line-clamp-1">
                              {category}
                            </span>
                          </div>
                        )}
                        {item.customization && (
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-[#E6321C] text-white text-[7px] font-mono font-bold uppercase">
                            BESPOKE
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[9px] font-bold uppercase tracking-wider text-[#0F3540] mb-0.5">
                                {category}
                              </div>
                              {productSlug ? (
                                <Link
                                  to={`/product/${productSlug}`}
                                  onClick={closeDrawer}
                                >
                                  <h4 className="m-0 text-[13px] font-bold text-[#171717] hover:text-[#0F3540] transition-colors line-clamp-1">
                                    {productTitle}
                                  </h4>
                                </Link>
                              ) : (
                                <h4 className="m-0 text-[13px] font-bold text-[#171717] line-clamp-1">
                                  {productTitle}
                                </h4>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                removeItem(item.id);
                              }}
                              className="w-6 h-6 rounded-full grid place-items-center bg-white border border-[#DDD3C5] text-[#6F6A63] hover:bg-[#E6321C] hover:text-white hover:border-[#E6321C] text-xs font-bold transition-colors cursor-pointer shrink-0"
                              aria-label="Remove item"
                            >
                              ×
                            </button>
                          </div>

                          {attributes.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#5C574F]">
                              {attributes.map((attr, idx) => (
                                <span key={idx} className="flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 border border-[#DDD3C5]">
                                  <span>{attr}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Stepper & Price */}
                        <div className="mt-2.5 flex items-center justify-between pt-1">
                          <div className="flex items-center rounded-full border border-[#DDD3C5] bg-white shadow-xs overflow-hidden">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                if (item.quantity > 1) {
                                  updateQuantity(item.id, item.quantity - 1);
                                } else {
                                  removeItem(item.id);
                                }
                              }}
                              className="flex h-7 w-7 items-center justify-center text-[#171717] hover:bg-[#0F3540] hover:text-white transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={10} strokeWidth={3} />
                            </button>
                            <span className="w-6 text-center font-mono text-[11px] font-bold text-[#171717]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                updateQuantity(item.id, item.quantity + 1);
                              }}
                              className="flex h-7 w-7 items-center justify-center text-[#171717] hover:bg-[#0F3540] hover:text-white transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus size={10} strokeWidth={3} />
                            </button>
                          </div>

                          <span className="font-mono text-[14px] font-bold text-[#E6321C]">
                            ₹{(item.total || (item.unitPrice * item.quantity)).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </m.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* ================= FOOTER ================= */}
        {items.length > 0 && (
          <div className="border-t border-[#DDD3C5] bg-white p-6 space-y-4 shrink-0">
            <div className="space-y-2 text-xs text-[#6F6A63]">
              <div className="flex justify-between">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-[#6F6A63]">Subtotal</span>
                <span className="font-mono font-bold text-[#171717]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#DDD3C5] text-base font-bold text-[#171717]">
                <span className="uppercase tracking-tight text-sm font-bold">Total</span>
                <span className="font-mono text-xl font-bold text-[#E6321C]">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-right text-[10px] font-medium text-[#6F6A63]">
                Pan-India taxes & complimentary prepaid shipping
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-[48px] rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wider shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Proceed to Checkout →
            </button>

            <Link
              to="/cart"
              onClick={closeDrawer}
              className="block text-center py-2.5 rounded-full text-xs font-bold tracking-wider text-[#0F3540] border border-[#DDD3C5] bg-[#FAF6EE] hover:border-[#0F3540] transition-all"
            >
              View Full Bag Summary
            </Link>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export default CartDrawer;
