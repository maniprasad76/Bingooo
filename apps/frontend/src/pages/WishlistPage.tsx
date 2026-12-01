import { useMemo } from 'react';
import { Picture } from '../components/ui/Picture';
import { IMAGES } from '../lib/images';
import { Link, useNavigate } from 'react-router-dom';
import { m, AnimatePresence } from 'framer-motion';
import {
  Heart,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  ArrowRight,
} from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';
import { useCart } from '../hooks/useCart';
import { useAuthStore } from '../store/auth';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { useProducts } from '../hooks/useProducts';
import { ProductPlaceholder } from '../components/ui/ProductPlaceholder';

export function WishlistPage() {
  const { wishlist, toggleWishlist, isLoading } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const items = useMemo(() => {
    return (wishlist || []).map((p: any) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      price: p.base_price,
      compareAtPrice: p.compare_at_price,
      color: p.variants?.[0]?.color || 'Black',
      colorHex: p.variants?.[0]?.colorHex || '#171717',
      size: p.variants?.[0]?.size || 'L',
      variantId: p.variants?.[0]?.id,
      image: p.images?.[0]?.url || p.images?.[0]?.object_key || '',
      category: p.category?.name || p.category || 'APPAREL',
    }));
  }, [wishlist]);

  const totalValue = useMemo(() => {
    return items.reduce((acc, curr) => acc + (Number(curr.price) || 0), 0);
  }, [items]);

  const handleAddToCart = (item: any) => {
    triggerHaptic('medium');
    if (!item.variantId) {
      navigate(`/product/${item.slug}`);
      return;
    }
    addItem(item.variantId, 1, undefined, {
      title: item.title,
      image: item.image,
      size: item.size,
      slug: item.slug,
      price: item.price,
      category: item.category || 'APPAREL',
    });
    toast({
      title: `${item.title} added to bag`,
      description: `Size ${item.size} • ₹${item.price}`,
      variant: 'success',
    });
  };

  const handleMoveAllToCart = () => {
    if (items.length === 0) {
      toast({ title: 'Your wishlist is empty', variant: 'info' });
      return;
    }
    triggerHaptic('success');
    items.forEach((item) => {
      if (item.variantId) {
        addItem(item.variantId, 1, undefined, {
          title: item.title,
          image: item.image,
          size: item.size,
          slug: item.slug,
          price: item.price,
          category: item.category || 'APPAREL',
        });
      }
    });
    toast({
      title: 'All items moved to shopping bag',
      description: `${items.length} saved pieces ready for checkout.`,
      variant: 'success',
    });
    navigate('/cart');
  };

  const handleRemove = (id: string) => {
    triggerHaptic('light');
    toggleWishlist(id, true);
  };

  // Curated recommendations from the live catalog
  const { data: picksData } = useProducts({ limit: 4 });
  const curatedPicks: any[] = picksData?.data ?? [];

  // ═══════════════════════════════════════════════════════════
  // EMPTY WISHLIST STATE (Matches the Exact Brand Artwork)
  // ═══════════════════════════════════════════════════════════
  if (items.length === 0 && !isLoading) {
    return (
      <main className="bg-[#f7eedb] text-[#171717] font-sans antialiased min-h-screen selection:bg-[#e6321c] selection:text-white">
        <SEO
          title="Your Wishlist is Empty — BINGOOO"
          description="Your wishlist is waiting. Explore our collection of premium heavyweight silhouettes and custom pieces."
          canonical="https://www.bingooo.co.in/wishlist"
          noindex={true}
        />

        {/* ── Editorial Empty Wishlist Canvas ── */}
        <section className="relative px-6 sm:px-12 py-10 sm:py-16 max-w-6xl mx-auto flex flex-col justify-between min-h-[75vh]">
          {/* Top Brand Corner Headers */}
          <div className="flex items-start justify-between gap-4 w-full pb-4 border-b border-[#DDD3C5]">
            <div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#171717]">
                Bingooo<span className="text-[#e6321c]">.</span>
              </div>
              <div className="text-[11px] font-semibold tracking-wider text-[#6f6a63] uppercase mt-0.5">
                Clothing • Custom • Culture
              </div>
            </div>
            <div className="text-right">
              <span className="rounded-full border border-[#DDD3C5] bg-white px-3.5 py-1 text-[10px] font-bold tracking-widest uppercase text-[#0F3540] shadow-xs">
                Wear What Defines You.
              </span>
            </div>
          </div>

          {/* Central Artwork & Callout */}
          <div className="my-auto py-8 sm:py-12 text-center space-y-6">
            {/* Hand-crafted bag with heart artwork */}
            <div className="relative inline-block max-w-[320px] sm:max-w-[380px] mx-auto rounded-2xl border border-[#DDD3C5] bg-white p-5 shadow-sm">
              <Picture
                image={IMAGES.wishlistBagHeart}
                loading="eager"
                alt="Your Wishlist is Empty — Bingooo"
                className="w-full h-auto object-contain mx-auto"
              />
            </div>

            {/* Headline & Description */}
            <div className="space-y-2 max-w-lg mx-auto">
              <div className="inline-block rounded-full border border-[#DDD3C5] bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F3540]">
                Saved Wishlist
              </div>
              <h1 className="font-script text-4xl sm:text-5xl text-[#0F3540]">
                Your Wishlist is Empty
              </h1>
              <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                Looks like you haven&apos;t saved anything yet. Find something you love and save it to your archive.
              </p>
            </div>

            {/* Primary Action Button */}
            <div className="pt-2">
              <Link
                to="/shop"
                onClick={() => triggerHaptic('medium')}
                className="inline-flex items-center justify-center h-12 px-8 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wider shadow-sm transition-all cursor-pointer"
              >
                <span>Explore Collections</span>
                <span className="ml-2 font-mono">→</span>
              </Link>
            </div>

            {/* 3 Pillar Features */}
            <div className="pt-8 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs text-center space-y-2">
                <Heart className="w-5 h-5 mx-auto text-[#e6321c]" />
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#171717]">
                  Save Favorite Styles
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs text-center space-y-2">
                <ShoppingBag className="w-5 h-5 mx-auto text-[#0F3540]" />
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#171717]">
                  Instant Checkout Ready
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs text-center space-y-2">
                <Star className="w-5 h-5 mx-auto text-[#0F3540]" />
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#171717]">
                  Curate Perfect Look
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Corner Stamps */}
          <div className="flex items-end justify-between pt-6 border-t border-[#DDD3C5] text-xs">
            <div className="space-y-0.5 text-left">
              <div className="text-xs font-bold text-[#171717]">
                More Than Clothes.
              </div>
              <div className="text-[11px] font-medium text-[#6f6a63]">
                A Culture.
              </div>
            </div>

            <div className="space-y-0.5 text-right">
              <div className="text-xs font-bold text-[#171717]">
                EST. 2026
              </div>
              <div className="text-[11px] font-medium text-[#6f6a63]">
                India
              </div>
            </div>
          </div>
        </section>

        {/* Guest prompt if not signed in */}
        {!isAuthenticated && (
          <section className="container-bingooo pb-12">
            <div className="p-6 rounded-2xl bg-white border border-[#DDD3C5] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#171717]">
                  Sign in to sync your saved pieces
                </h3>
                <p className="text-xs text-[#6f6a63] mt-1">
                  Create an account or sign in to access your saved garments across devices and receive restock alerts.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wider shadow-xs transition-all shrink-0"
              >
                Sign In / Register →
              </Link>
            </div>
          </section>
        )}

        {/* Recommended Drops — real catalog only; hidden while the store has no products */}
        {curatedPicks.length > 0 && (
          <section className="py-16 bg-[#FAF6EE] border-t border-[#ddd3c5]">
            <div className="container-bingooo">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-3">
                <div>
                  <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#6f6a63] mb-1.5">
                    Curated For You
                  </div>
                  <h2 className="m-0 font-script text-[clamp(28px,4vw,42px)] text-[#0F3540]">
                    Recommended Drops
                  </h2>
                </div>

                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F3540] hover:text-[#e6321c] transition-colors"
                >
                  <span>View Full Collection</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {curatedPicks.map((prod) => (
                  <article
                    key={prod.id}
                    className="group flex flex-col justify-between bg-white border border-[#ddd3c5] p-3 text-left transition-all hover:shadow-md rounded-2xl"
                  >
                    <div>
                      <div className="aspect-[4/5] bg-[#FAF6EE] overflow-hidden relative rounded-xl">
                        <Link to={`/product/${prod.slug}`} className="block w-full h-full">
                          {prod.images?.[0]?.url ? (
                            <img loading="lazy" decoding="async"
                              src={prod.images[0].url}
                              alt={prod.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                            />
                          ) : (
                            <ProductPlaceholder name={prod.title} />
                          )}
                        </Link>
                      </div>

                      <div className="pt-3">
                        <div className="flex items-baseline justify-between gap-1">
                          <Link to={`/product/${prod.slug}`}>
                            <h4 className="text-[12px] font-bold text-[#171717] group-hover:text-[#0F3540] transition-colors line-clamp-1">
                              {prod.title}
                            </h4>
                          </Link>
                          <span className="text-[13px] font-bold text-[#E6321C] font-mono">
                            ₹{(prod as any).base_price || prod.basePrice}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#6f6a63] mt-1">
                          {prod.category?.name || 'Heavyweight'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#ddd3c5]">
                      <Link
                        to={`/product/${prod.slug}`}
                        className="w-full h-9 flex items-center justify-center rounded-full border border-[#DDD3C5] text-[#0F3540] hover:bg-[#0F3540] hover:text-white hover:border-[#0F3540] text-xs font-bold transition-colors"
                      >
                        View Garment →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // POPULATED WISHLIST STATE (When User Has Saved Items)
  // ═══════════════════════════════════════════════════════════
  return (
    <main className="bg-[#f7eedb] text-[#171717] font-sans antialiased min-h-screen selection:bg-[#e6321c] selection:text-white">
      <SEO
        title="My Wishlist — BINGOOO"
        description="View and manage your saved heavyweight streetwear styles, move items to cart, and track favorite menswear drops at Bingooo."
        canonical="https://www.bingooo.co.in/wishlist"
        noindex={true}
      />

      {/* =======================================================
           HERO SECTION
      ======================================================= */}
      <section className="min-h-[420px] lg:min-h-[460px] grid grid-cols-1 lg:grid-cols-[50%_50%] bg-[#FAF6EE] border-b border-[#DDD3C5]">
        <div className="flex flex-col justify-center py-10 px-6 sm:px-10 lg:py-14 lg:px-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD3C5] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0F3540] shadow-xs mb-4 w-max">
            <span className="w-2 h-2 rounded-full bg-[#E6321C]" />
            <span>01 // Curated Archive</span>
          </div>

          <h1 className="my-2 mb-4 font-script text-[clamp(44px,6vw,74px)] leading-[1.02] text-[#0F3540]">
            Your Saved Pieces.
          </h1>

          <p className="max-w-[420px] m-0 mb-6 text-[#5C574F] text-xs sm:text-sm font-medium leading-relaxed">
            Your personal archive of heavyweight silhouettes, limited drops, and custom pieces waiting to be tailored.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wider shadow-sm transition-all cursor-pointer"
            >
              Move All to Bag ({items.length}) →
            </button>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-white text-[#171717] border border-[#DDD3C5] hover:border-[#0F3540] text-xs font-bold tracking-wider shadow-xs transition-all"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Editorial Artwork Shot */}
        <div className="h-[300px] sm:h-[380px] lg:h-auto overflow-hidden relative flex items-center justify-center bg-white p-6 sm:p-10 border-t lg:border-t-0 lg:border-l border-[#DDD3C5]">
          <Picture
            image={IMAGES.emptyWishlistArt}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt="Bingooo curated wishlist archive"
            className="w-full h-full object-contain max-h-[400px]"
          />
        </div>
      </section>

      {/* =======================================================
           STATEMENT SECTION
      ======================================================= */}
      <section className="py-12 sm:py-16 px-5 bg-[#0F3540] text-white text-center">
        <div className="inline-block rounded-full border border-white/30 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-3 text-[#F7EEDB]">
          Personal Style
        </div>

        <h2 className="max-w-[900px] mx-auto m-0 font-script text-[clamp(30px,4.5vw,56px)] leading-[1.1] text-white">
          Style isn't what everyone <span className="text-[#E6321C]">wears</span> — it's what feels like you.
        </h2>
      </section>

      {/* =======================================================
           NUMBERS / STATS STRIP
      ======================================================= */}
      <section className="py-8 bg-[#FAF6EE] border-b border-[#DDD3C5]">
        <div className="container-bingooo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-[#DDD3C5] bg-white shadow-xs">
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0F3540]">
                {items.length}
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase text-[#6f6a63]">
                Saved Garments
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[#DDD3C5] bg-white shadow-xs">
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0F3540]">
                ₹{totalValue.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase text-[#6f6a63]">
                Total Archive Value
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[#DDD3C5] bg-white shadow-xs">
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0F3540]">
                FREE
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase text-[#6f6a63]">
                Pan-India Delivery
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-[#DDD3C5] bg-white shadow-xs">
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#e6321c]">
                7 DAYS
              </div>
              <div className="mt-1 text-[11px] font-semibold uppercase text-[#6f6a63]">
                Doorstep Exchange
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           MAIN WISHLIST SECTION (Items Grid)
      ======================================================= */}
      <section className="py-14 sm:py-20" id="wishlist-grid">
        <div className="container-bingooo">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4 pb-4 border-b border-[#DDD3C5]">
            <div>
              <div className="inline-block rounded-full border border-[#DDD3C5] bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F3540] mb-2">
                Personal Selection
              </div>
              <h2 className="m-0 font-script text-3xl sm:text-4xl text-[#0F3540]">
                Saved Archive ({items.length})
              </h2>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={handleMoveAllToCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wider shadow-xs transition-all cursor-pointer"
              >
                <ShoppingBag size={13} />
                <span>Move All to Cart →</span>
              </button>
            )}
          </div>

          <m.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            <AnimatePresence>
              {items.map((item) => (
                <m.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="group flex flex-col justify-between rounded-2xl border border-[#DDD3C5] bg-white p-3 sm:p-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div>
                    {/* Image Canvas with Heart Button */}
                    <div className="relative aspect-[4/5] rounded-xl bg-[#FAF6EE] overflow-hidden">
                      <Link to={`/product/${item.slug}`} className="block w-full h-full">
                        {item.image ? (
                          <img loading="lazy" decoding="async"
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <ProductPlaceholder name={item.title} />
                        )}
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full border border-[#DDD3C5] bg-white/95 text-[#e6321c] flex items-center justify-center shadow-xs transition-all cursor-pointer"
                        aria-label="Remove from wishlist"
                      >
                        <Heart size={14} className="fill-[#e6321c] text-[#e6321c]" />
                      </button>
                    </div>

                    {/* Metadata */}
                    <div className="pt-3">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-[#6f6a63] mb-1.5">
                        <span className="rounded-full border border-[#DDD3C5] px-2 py-0.5 bg-[#FAF6EE]">{item.color}</span>
                        <span className="rounded-full border border-[#DDD3C5] px-2 py-0.5 bg-[#FAF6EE]">Size {item.size}</span>
                      </div>

                      <Link to={`/product/${item.slug}`}>
                        <h3 className="text-xs sm:text-sm font-bold text-[#171717] group-hover:text-[#0F3540] transition-colors line-clamp-1 mb-1">
                          {item.title}
                        </h3>
                      </Link>

                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-mono text-sm sm:text-base font-bold text-[#E6321C]">
                          ₹{item.price}
                        </span>
                        {item.compareAtPrice && item.compareAtPrice > item.price && (
                          <span className="font-mono text-xs text-[#6f6a63] line-through">
                            ₹{item.compareAtPrice}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-[#DDD3C5] grid grid-cols-[1fr_36px] gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      className="h-9 rounded-full flex items-center justify-center gap-1.5 bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wide transition-all cursor-pointer"
                    >
                      <ShoppingBag size={12} />
                      <span>Move to Bag</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="h-9 rounded-full flex items-center justify-center border border-[#DDD3C5] bg-white text-[#6f6a63] hover:text-[#e6321c] hover:border-[#e6321c] transition-all cursor-pointer"
                      aria-label="Delete item"
                      title="Remove"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </m.article>
              ))}
            </AnimatePresence>
          </m.div>
        </div>
      </section>

      {/* =======================================================
           TRUST & PERKS STRIP
      ======================================================= */}
      <section className="py-10 bg-[#FAF6EE] border-t border-[#DDD3C5]">
        <div className="container-bingooo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs flex flex-col items-center text-center">
              <Truck size={22} className="text-[#0F3540] mb-2" />
              <div className="text-xs font-bold text-[#171717]">
                Express Dispatch
              </div>
              <p className="text-[11px] text-[#6f6a63] mt-0.5">3–5 Days Pan-India</p>
            </div>

            <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs flex flex-col items-center text-center">
              <RotateCcw size={22} className="text-[#0F3540] mb-2" />
              <div className="text-xs font-bold text-[#171717]">
                7-Day Exchange
              </div>
              <p className="text-[11px] text-[#6f6a63] mt-0.5">Doorstep Fit Courier</p>
            </div>

            <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs flex flex-col items-center text-center">
              <ShieldCheck size={22} className="text-[#0F3540] mb-2" />
              <div className="text-xs font-bold text-[#171717]">
                240+ GSM Cotton
              </div>
              <p className="text-[11px] text-[#6f6a63] mt-0.5">Authentic Combed Yarn</p>
            </div>

            <div className="rounded-2xl border border-[#DDD3C5] bg-white p-4 shadow-xs flex flex-col items-center text-center">
              <Headphones size={22} className="text-[#0F3540] mb-2" />
              <div className="text-xs font-bold text-[#171717]">
                Direct Concierge
              </div>
              <p className="text-[11px] text-[#6f6a63] mt-0.5">WhatsApp Support</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default WishlistPage;
