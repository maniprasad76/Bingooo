import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight, ShieldCheck, Truck, RefreshCw, Layers, Tag, Sparkles } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import {
  generateOrganizationSchema,
  generateLocalBusinessSchema,
  generateWebSiteSchema,
} from '../lib/seo/schema';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { prefetchProduct } from '../lib/utils/preloader';
import { useProducts } from '../hooks/useProducts';
import { ProductPlaceholder } from '../components/ui/ProductPlaceholder';
import { InstagramIcon } from '../components/ui/SocialIcons';
import { BINGOOO_INSTAGRAM_URL, BINGOOO_INSTAGRAM_HANDLE } from '../lib/social';
import { resolveImageUrl } from '../lib/utils';

const INSTAGRAM_HIGHLIGHTS = [
  {
    tag: '01 / TAILORED',
    title: 'Monochrome Suit',
    subtitle: 'Tailored studio cut',
    image: '/ig-drop.webp?v=2',
    objectPosition: 'object-top',
  },
  {
    tag: '02 / ARCHIVE',
    title: 'Sunlit Linen Layers',
    subtitle: 'Relaxed everyday drape',
    image: '/ig-fits.webp?v=2',
    objectPosition: 'object-top',
  },
  {
    tag: '03 / ESSENTIALS',
    title: 'Heavy Knit Polos',
    subtitle: 'Combed cotton stack',
    image: '/ig-fleece.webp?v=2',
    objectPosition: 'object-center',
  },
  {
    tag: '04 / STUDIO',
    title: 'Crafted Indigo Editions',
    subtitle: 'Raw texture studio study',
    image: '/ig-studio.webp?v=2',
    objectPosition: 'object-center',
  },
];

const SOCIAL_PROOF_ITEMS = [
  { icon: ShieldCheck, title: '100% Secure Payment', subtitle: 'UPI, Cards & Razorpay' },
  { icon: Truck, title: 'All-India Delivery', subtitle: 'Free prepaid across 19k+ pincodes' },
  { icon: RefreshCw, title: '7-Day Easy Exchange', subtitle: 'Doorstep reverse pickup' },
  { icon: Layers, title: '240–430 GSM Cotton', subtitle: 'Super-combed heavyweight build' },
];

const SALE_TICKER_ITEMS = [
  { icon: Tag, label: 'Drop 01 Sale — Extra 5% Off Prepaid', to: '/shop' },
  { icon: Sparkles, label: 'Spin & Win Up To 15% Off', to: '/game' },
  { icon: Truck, label: 'Free Pan-India Express Delivery', to: '/shop' },
  { icon: Layers, label: '240–430 GSM Combed Essentials', to: '/customize' },
];

interface FeaturedProduct {
  id: string;
  name: string;
  price: string;
  image: string;
  category?: string;
  swatches: string[];
  link: string;
}

export function HomePage() {
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const productsQuery = useProducts({ limit: 8 });
  const apiProducts = productsQuery.data?.data;

  const displayFeaturedProducts = useMemo<FeaturedProduct[]>(() => {
    if (Array.isArray(apiProducts) && apiProducts.length > 0) {
      return apiProducts.slice(0, 8).map((p: any) => {
        const rawImage =
          p.images?.[0]?.url ||
          p.images?.[0]?.object_key ||
          (typeof p.images?.[0] === 'string' ? p.images[0] : '') ||
          p.image_url ||
          p.imageUrl ||
          p.image ||
          '';
        const primaryImage = resolveImageUrl(rawImage);

        const swatches = p.variants?.length
          ? Array.from(new Set(p.variants.map((v: any) => v.colorHex || v.color_hex).filter(Boolean))).slice(0, 3)
          : ['#171717', '#ffffff', '#737373'];

        return {
          id: p.id,
          name: p.title || p.name,
          price: `₹${p.base_price || p.price || 699}`,
          image: primaryImage,
          category: p.category?.name || '',
          swatches: (swatches.length ? swatches : ['#171717', '#ffffff', '#737373']) as string[],
          link: `/product/${p.slug || p.id}`,
        };
      });
    }
    return [];
  }, [apiProducts]);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    triggerHaptic('light');
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="bg-white text-[#171717] font-sans antialiased selection:bg-[#171717] selection:text-white">
      <SEO
        title="Bingooo® — Minimal Heavyweight Streetwear & Custom Studio India"
        description="Shop 240–280 GSM heavyweight oversized t-shirts, hoodies, and custom printed apparel. Clean minimal essentials engineered for everyday wear with free pan-India delivery."
        keywords="oversized t-shirts for men, 240 gsm oversized t shirt, heavyweight t shirt india, minimal streetwear india, custom t shirt printing india, bingooo"
        canonical="https://www.bingooo.co.in"
        schema={[
          generateWebSiteSchema(),
          generateOrganizationSchema(),
          generateLocalBusinessSchema(),
        ]}
      />

      {/* =========================================================
          1. HERO BAND (Full-Bleed Edge-to-Edge Image + In-Image Overlay CTAs)
      ========================================================= */}
      <div className="bg-white">
        <section className="relative w-full h-[380px] sm:h-[520px] lg:h-[78vh] lg:max-h-[760px] overflow-hidden rounded-b-[40px] sm:rounded-b-[64px] border-b border-[#EAEAEA] bg-[#E5E5E5]">
          <h1 className="sr-only font-heading">
            Bingooo Minimal Apparel &amp; Custom Studio
          </h1>
          <img
            src="/hero-editorial.webp?v=3"
            alt="Bingooo minimal editorial silhouette"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-[50%_38%] select-none block"
          />

          {/* Subtle bottom contrast scrim keeping center face unobstructed */}
          <div
            className="absolute inset-x-0 bottom-0 h-44 sm:h-52 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Centered minimal tagline + Shop & Custom buttons inside image */}
          <div className="absolute inset-x-0 bottom-6 sm:bottom-10 px-4 flex flex-col items-center text-center z-10">
            <p className="m-0 text-xs sm:text-sm font-medium text-white/95 tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] max-w-md">
              Heavyweight essentials built for clean form and personal expression.
            </p>

            <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <Link
                to="/shop"
                onClick={() => triggerHaptic('light')}
                className="h-9 sm:h-10 px-5 sm:px-6 rounded-full bg-white hover:bg-[#F3F3F3] text-[#171717] text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-[0_4px_16px_rgba(0,0,0,0.18)] group"
              >
                <span>Shop</span>
                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/customize"
                onClick={() => triggerHaptic('light')}
                className="h-9 sm:h-10 px-5 sm:px-6 rounded-full bg-[#171717]/80 hover:bg-[#171717] backdrop-blur-md border border-white/25 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors shadow-[0_4px_16px_rgba(0,0,0,0.18)]"
              >
                <span>Custom Studio</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Thin Minimal Black Rotating Sale Line (Right to Left) */}
      <div className="bg-white pt-4 sm:pt-5">
        <div
          aria-label="Sale and drop highlights"
          className="w-full h-7 sm:h-8 bg-[#171717] text-white overflow-hidden flex items-center select-none group border-y border-[#262626]"
        >
          <div className="animate-marquee-rtl group-hover:[animation-play-state:paused] items-center whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 || undefined}
                className="flex items-center shrink-0"
              >
                {[0, 1].map((pass) =>
                  SALE_TICKER_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={`${dup}-${pass}-${item.label}`}
                        to={item.to}
                        tabIndex={dup === 1 || pass === 1 ? -1 : undefined}
                        onClick={() => triggerHaptic('light')}
                        className="inline-flex items-center gap-2 px-5 sm:px-6 text-[10px] font-medium tracking-[0.16em] uppercase text-white/90 hover:text-white transition-colors"
                      >
                        <Icon size={11} strokeWidth={1.75} className="text-white/75 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                        <span className="ml-3 h-[3px] w-[3px] rounded-full bg-white/30" aria-hidden="true" />
                      </Link>
                    );
                  })
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================
          2. COLLECTION & FEATURED GRID (Clean White Band)
      ========================================================= */}
      <div className="bg-[#F3F3F3]">
        <section className="bg-white rounded-b-[40px] sm:rounded-b-[64px] border-b border-[#EAEAEA] pt-8 pb-16 sm:pt-10 sm:pb-20">
          <div className="container-bingooo">
          {/* Hairline + Tilted Pill Divider Before Store Catalog */}
          <div className="relative flex items-center justify-center mb-12 sm:mb-14">
            <div className="absolute inset-x-0 h-px bg-[#E2E2E2]" aria-hidden="true" />
            <span className="relative bg-white border border-[#E5E5E5] rounded-full px-5 py-1.5 text-[11px] font-medium text-[#171717] rotate-1 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              Collection
            </span>
          </div>

          {/* Featured Products Grid */}
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-7">
              <div>
                <h2 className="m-0 font-heading font-semibold text-xl sm:text-2xl tracking-tight text-[#171717]">
                  Featured Picks
                </h2>
                <p className="mt-1 mb-0 text-xs text-[#737373]">
                  Minimal staples &amp; customizable blanks ready to ship.
                </p>
              </div>

              <Link
                to="/shop"
                className="h-9 px-4 rounded-full bg-white border border-[#E5E5E5] hover:border-[#171717] text-xs font-medium text-[#171717] inline-flex items-center gap-1.5 transition-colors"
              >
                <span>View All</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>

            {displayFeaturedProducts.length === 0 ? (
              <div className="py-12 px-6 text-center bg-white rounded-3xl border border-[#E5E5E5] max-w-xl mx-auto">
                <p className="text-sm font-semibold text-[#171717] mb-1">
                  New collection dropping soon
                </p>
                <p className="text-xs text-[#737373]">
                  Products published from the Admin Panel will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {displayFeaturedProducts.map((prod) => (
                  <article
                    key={prod.id}
                    className="bg-white rounded-2xl border border-[#E5E5E5] hover:border-[#171717] transition-all duration-200 overflow-hidden flex flex-col group"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F7F7] border-b border-[#EFEFEF] p-3">
                      <button
                        onClick={(e) => toggleWishlist(prod.id, e)}
                        className="absolute right-2.5 top-2.5 w-8 h-8 rounded-full border border-[#E5E5E5] bg-white grid place-items-center z-10 transition-colors hover:border-[#171717] cursor-pointer"
                        aria-label="Add to wishlist"
                      >
                        <Heart
                          size={13}
                          className={wishlist[prod.id] ? 'fill-[#171717] text-[#171717]' : 'text-[#171717]'}
                        />
                      </button>

                      <Link
                        to={prod.link}
                        onMouseEnter={() => prefetchProduct(prod.link.replace('/product/', ''))}
                        onTouchStart={() => prefetchProduct(prod.link.replace('/product/', ''))}
                        className="block h-full w-full"
                      >
                        {prod.image && !failedImages[prod.id] ? (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={prod.image}
                            alt={prod.name}
                            className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                            onError={() => {
                              setFailedImages((prev) => ({ ...prev, [prod.id]: true }));
                            }}
                          />
                        ) : (
                          <ProductPlaceholder name={prod.name} category={prod.category} />
                        )}
                      </Link>
                    </div>

                    <div className="p-4 flex flex-col justify-between flex-1">
                      <div>
                        <p className="m-0 mb-1 text-xs sm:text-sm font-medium text-[#171717] truncate">
                          <Link to={prod.link} className="hover:opacity-75 transition-opacity">
                            {prod.name}
                          </Link>
                        </p>
                        <p className="m-0 font-mono text-xs sm:text-sm font-semibold text-[#171717]">
                          {prod.price}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#F3F3F3]">
                        <div className="flex gap-1.5">
                          {prod.swatches.map((swatchColor, idx) => (
                            <span
                              key={idx}
                              className="w-3 h-3 rounded-full border border-[#D4D4D4]"
                              style={{ backgroundColor: swatchColor }}
                            />
                          ))}
                        </div>
                        <Link
                          to={prod.link}
                          className="text-[11px] font-medium text-[#737373] hover:text-[#171717] transition-colors"
                        >
                          View →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================
          3. INSTAGRAM COMMUNITY SECTION (Soft Grey Band)
      ========================================================= */}
      <section className="bg-[#F3F3F3] pt-14 pb-16 sm:pt-16 sm:pb-20">
        <div className="container-bingooo">
          {/* Hairline + Floating Tilted Pill */}
          <div className="relative flex items-center justify-center mb-10 sm:mb-12">
            <div className="absolute inset-x-0 h-px bg-[#E2E2E2]" aria-hidden="true" />
            <span className="relative bg-white border border-[#E5E5E5] rounded-full px-5 py-1.5 text-[11px] font-medium text-[#171717] -rotate-2 shadow-[0_1px_4px_rgba(0,0,0,0.03)] inline-flex items-center gap-1.5">
              <InstagramIcon className="w-3 h-3 text-[#171717]" />
              <span>Instagram</span>
            </span>
          </div>

          <div className="max-w-xl mx-auto text-center mb-10 sm:mb-12">
            <h2 className="m-0 font-heading font-semibold text-[clamp(22px,3vw,32px)] leading-[1.22] tracking-[-0.025em]">
              <span className="text-[#171717]">Follow </span>
              <span className="text-[#737373]">{BINGOOO_INSTAGRAM_HANDLE}</span>
              <span className="text-[#171717]"> for daily drops</span>
            </h2>
            <p className="mt-2.5 mb-0 text-xs sm:text-sm text-[#737373] leading-relaxed">
              Studio print runs, restock alerts, and minimal daily styling.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto">
            {INSTAGRAM_HIGHLIGHTS.map((item) => (
              <a
                key={item.tag}
                href={BINGOOO_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="rounded-2xl bg-white border border-[#E5E5E5] hover:border-[#171717] overflow-hidden flex flex-col transition-all duration-200 group"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F5] border-b border-[#EFEFEF]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="eager"
                    decoding="sync"
                    className={`h-full w-full object-cover ${item.objectPosition} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 border border-[#E5E5E5] px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#171717] uppercase">
                    {item.tag}
                  </span>
                  <span className="absolute right-3 top-3 w-7 h-7 rounded-full bg-white/95 border border-[#E5E5E5] group-hover:border-[#171717] grid place-items-center transition-colors">
                    <ArrowUpRight size={13} className="text-[#171717]" />
                  </span>
                </div>

                <div className="p-4">
                  <div className="text-xs sm:text-sm font-semibold text-[#171717] tracking-tight truncate">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[11px] sm:text-xs text-[#737373] truncate">
                    {item.subtitle}
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-9 flex justify-center">
            <a
              href={BINGOOO_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic('light')}
              className="h-10 px-6 rounded-full bg-[#191919] hover:bg-[#333333] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors group"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>Follow {BINGOOO_INSTAGRAM_HANDLE}</span>
              <ArrowUpRight
                size={14}
                className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          {/* Minimal Social Proof Icons Strip */}
          <div className="mt-14 pt-10 border-t border-[#E2E2E2] max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {SOCIAL_PROOF_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center shrink-0">
                    <Icon size={17} strokeWidth={1.6} className="text-[#171717]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-[#171717] tracking-tight">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] sm:text-xs text-[#737373] leading-snug">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
