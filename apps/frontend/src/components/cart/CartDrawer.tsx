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
      className="!bg-white border-l border-[#E5E5E5] font-sans text-[#111111]"
    >
      <div className="flex h-full flex-col justify-between">
        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-5 bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="m-0 font-heading font-bold text-xl tracking-tight text-[#111111] leading-none">
              Your Cart
            </h2>
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#111111] text-white font-mono text-[10px] font-bold">
              {items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              closeDrawer();
            }}
            className="w-8 h-8 rounded-full grid place-items-center bg-white border border-[#E5E5E5] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X size={15} />
          </button>
        </div>

        {/* ================= ITEM LIST ================= */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E5E5]">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-xs font-medium text-[#737373]">
              Loading cart...
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-20 text-center">
              <span className="w-12 h-12 rounded-full border border-[#E5E5E5] flex items-center justify-center text-xs font-bold font-mono mb-4 bg-[#FAFAFA] text-[#111111]">
                00
              </span>
              <h3 className="font-heading font-bold text-xl text-[#111111] mb-2">
                Your Cart is Empty
              </h3>
              <p className="text-[13px] text-[#737373] max-w-[240px] leading-relaxed mb-6">
                Nothing here yet. Explore garments built for daily wear.
              </p>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  closeDrawer();
                  navigate('/shop');
                }}
                className="inline-flex h-11 rounded-full items-center px-6 bg-[#111111] text-white text-xs font-semibold tracking-wide hover:bg-[#262626] transition-colors cursor-pointer"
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
                    <div className="flex gap-4 py-4">
                      {/* Image Thumbnail */}
                      <div className="relative h-[104px] w-[82px] shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center">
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
                          <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center bg-[#F5F5F5]">
                            <span className="font-heading font-extrabold text-sm tracking-tight text-[#111111]">B.</span>
                            <span className="text-[7px] font-mono text-[#737373] uppercase tracking-wider mt-0.5 line-clamp-1">
                              {category}
                            </span>
                          </div>
                        )}
                        {item.customization && (
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#111111] text-white text-[7px] font-mono font-bold uppercase">
                            CUSTOM
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[9px] font-mono font-semibold uppercase tracking-wider text-[#737373] mb-0.5">
                                {category}
                              </div>
                              {productSlug ? (
                                <Link
                                  to={`/product/${productSlug}`}
                                  onClick={closeDrawer}
                                >
                                  <h4 className="m-0 text-[13px] font-semibold text-[#111111] hover:opacity-75 transition-opacity line-clamp-1">
                                    {productTitle}
                                  </h4>
                                </Link>
                              ) : (
                                <h4 className="m-0 text-[13px] font-semibold text-[#111111] line-clamp-1">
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
                              className="w-6 h-6 rounded-full grid place-items-center bg-white border border-[#E5E5E5] text-[#737373] hover:bg-[#111111] hover:text-white hover:border-[#111111] text-xs font-bold transition-colors cursor-pointer shrink-0"
                              aria-label="Remove item"
                            >
                              ×
                            </button>
                          </div>

                          {attributes.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-[#525252]">
                              {attributes.map((attr, idx) => (
                                <span key={idx} className="flex items-center gap-1.5 rounded bg-[#FAFAFA] px-2 py-0.5 border border-[#E5E5E5]">
                                  <span>{attr}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Stepper & Price */}
                        <div className="mt-2.5 flex items-center justify-between pt-1">
                          <div className="flex items-center rounded-full border border-[#E5E5E5] bg-white overflow-hidden">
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
                              className="flex h-7 w-7 items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={10} strokeWidth={2.5} />
                            </button>
                            <span className="w-6 text-center font-mono text-[11px] font-semibold text-[#111111]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                updateQuantity(item.id, item.quantity + 1);
                              }}
                              className="flex h-7 w-7 items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus size={10} strokeWidth={2.5} />
                            </button>
                          </div>

                          <span className="font-mono text-[14px] font-bold text-[#111111]">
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
          <div className="border-t border-[#E5E5E5] bg-white p-6 space-y-3.5 shrink-0">
            <div className="space-y-2 text-xs text-[#737373]">
              <div className="flex justify-between">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Subtotal</span>
                <span className="font-mono font-bold text-[#111111]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E5E5E5] text-base font-bold text-[#111111]">
                <span className="uppercase tracking-tight text-sm font-bold">Total</span>
                <span className="font-mono text-xl font-bold text-[#111111]">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-right text-[10px] font-medium text-[#737373]">
                Pan-India taxes & free prepaid shipping
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-[46px] rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              Proceed to Checkout →
            </button>

            <Link
              to="/cart"
              onClick={closeDrawer}
              className="block text-center py-2.5 rounded-full text-xs font-semibold tracking-wide text-[#111111] border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#111111] transition-colors"
            >
              View Full Bag
            </Link>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export default CartDrawer;
