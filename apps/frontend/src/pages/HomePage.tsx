import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Truck,
  Package,
  Headphones,
  ShieldCheck,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import {
  generateOrganizationSchema,
  generateLocalBusinessSchema,
  generateWebSiteSchema,
} from '../lib/seo/schema';
import { InstagramIcon } from '../components/ui/SocialIcons';
import { BINGOOO_INSTAGRAM_URL, BINGOOO_INSTAGRAM_HANDLE } from '../lib/social';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { prefetchProduct } from '../lib/utils/preloader';
import { useProducts } from '../hooks/useProducts';
import { ProductPlaceholder } from '../components/ui/ProductPlaceholder';
import { resolveImageUrl } from '../lib/utils';
import { Picture } from '../components/ui/Picture';
import { IMAGES, type ImageAsset } from '../lib/images';

interface FeaturedProduct {
  id: string;
  name: string;
  price: string;
  image: string;
  category?: string;
  swatches: string[];
  link: string;
}

const FEATURED_PRODUCTS: FeaturedProduct[] = [];

interface CommunityFit {
  id: string;
  image: ImageAsset;
  alt: string;
  badge: string;
  title: string;
  subtitle: string;
  objectPos?: string;
}

const COMMUNITY_FITS: CommunityFit[] = [
  {
    id: 'fit-campaign',
    image: IMAGES.realFit3,
    alt: 'Bingooo — Wear What Defines You campaign look',
    badge: 'Campaign',
    title: 'Wear What Defines You',
    subtitle: 'Storefront Atelier',
    objectPos: 'object-[35%_center]',
  },
  {
    id: 'fit-white-tee',
    image: IMAGES.realFit2,
    alt: 'Bingooo — Classic Heavyweight Oversized Tee in Off-White',
    badge: 'Oversized Tee',
    title: 'Off-White Heavyweight',
    subtitle: '240 GSM Cotton',
    objectPos: 'object-center',
  },
  {
    id: 'fit-olive-hoodie',
    image: IMAGES.realFit1,
    alt: 'Bingooo — Heavyweight Fleece Hoodie in Forest Olive',
    badge: 'Hoodie Drop',
    title: 'Fleece Hoodie',
    subtitle: '380 GSM Fleece',
    objectPos: 'object-center',
  },
  {
    id: 'fit-kraft-bag',
    image: IMAGES.realFit4,
    alt: 'Bingooo — Real You. Real Fit. Signature Kraft Tote & Packaging',
    badge: 'Signature',
    title: 'Signature Kraft',
    subtitle: 'Real You. Real Fit.',
    objectPos: 'object-center',
  },
  {
    id: 'fit-street-walk',
    image: IMAGES.realFit5,
    alt: 'Bingooo — Street style everyday culture with Bingooo bag',
    badge: 'Street Style',
    title: 'Everyday Culture',
    subtitle: 'Streetwear Fits',
    objectPos: 'object-center',
  },
  {
    id: 'fit-couple-walk',
    image: IMAGES.realFit6,
    alt: 'Bingooo — Real You. Real Fit. couple streetwear lookbook with shopping bags',
    badge: 'Community',
    title: 'Real You. Real Fit.',
    subtitle: 'Better Outfits. Brighter Days.',
    objectPos: 'object-center',
  },
];

export function HomePage() {
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [selectedFitIndex, setSelectedFitIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const productsQuery = useProducts({ limit: 6 });
  const apiProducts = productsQuery.data?.data;

  const displayFeaturedProducts = useMemo(() => {
    if (Array.isArray(apiProducts) && apiProducts.length > 0) {
      return apiProducts.slice(0, 6).map((p: any) => {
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
          : ['#171717', '#ffffff', '#d9cbb8'];

        return {
          id: p.id,
          name: p.title || p.name,
          price: `₹${p.base_price || p.price || 999}`,
          image: primaryImage,
          category: p.category?.name || '',
          swatches: (swatches.length ? swatches : ['#171717', '#ffffff', '#d9cbb8']) as string[],
          link: `/product/${p.slug || p.id}`,
        };
      });
    }
    return FEATURED_PRODUCTS;
  }, [apiProducts]);

  useEffect(() => {
    if (selectedFitIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFitIndex(null);
      if (e.key === 'ArrowLeft') {
        setSelectedFitIndex((prev) => (prev !== null ? (prev === 0 ? COMMUNITY_FITS.length - 1 : prev - 1) : null));
      }
      if (e.key === 'ArrowRight') {
        setSelectedFitIndex((prev) => (prev !== null ? (prev === COMMUNITY_FITS.length - 1 ? 0 : prev + 1) : null));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [selectedFitIndex]);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    triggerHaptic('light');
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="bg-[#F7EEDB] text-[#171717] font-sans antialiased selection:bg-[#0F3540] selection:text-white">
      <SEO
        title="Bingooo® — Oversized T-Shirts for Men (240 GSM) & Luxury Streetwear India"
        description="Shop India's #1 240–280 GSM heavyweight oversized t-shirts for men & streetwear. 100% super-combed cotton, drop-shoulder fit, custom printing studio. 100% secure prepaid checkout & free pan-India delivery."
        keywords="oversized t-shirts for men, 240 gsm oversized t shirt, heavyweight t shirt india, drop shoulder t shirt, luxury streetwear india, custom oversized t shirt printing india, streetwear brand india, boxy fit t shirt men, 100 combed cotton oversized tee, 380 gsm fleece hoodie, acid wash oversized t shirt, dtf printing custom t shirt, oversized tees india, bingooo menswear"
        canonical="https://www.bingooo.co.in"
        schema={[
          generateWebSiteSchema(),
          generateOrganizationSchema(),
          generateLocalBusinessSchema(),
        ]}
      />

      {/* =========================================================
          1. HERO BANNER — Illustrated Meadow & Right Sky Copy
      ========================================================= */}
      <section className="relative w-full min-h-[440px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[640px] overflow-hidden bg-[#0F3540] flex items-center">
        <img
          src="/art/hero-meadow.jpg"
          loading="eager"
          fetchPriority="high"
          alt="Bingooo — Wear What Defines You"
          className="absolute inset-0 w-full h-full object-cover object-[28%_center] md:object-center block select-none pointer-events-none"
        />
        {/* Light edge scrim on the right so sky artwork keeps full clarity while headline stays crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-[#0B2831]/45 via-[#0F3540]/15 to-transparent pointer-events-none"
        />

        <div className="container-bingooo relative z-10 py-14 sm:py-20 flex justify-center md:justify-end">
          <div className="max-w-[460px] text-center flex flex-col items-center">
            <span className="text-lg sm:text-xl font-extrabold tracking-[-0.03em] text-white drop-shadow-sm mb-2">
              Bingooo<span className="text-[#E6321C]">.</span>
            </span>

            <h1 className="m-0 font-script font-normal text-[#F7EEDB] text-[clamp(40px,5.6vw,68px)] leading-[1.06] tracking-normal drop-shadow-[0_3px_14px_rgba(11,40,49,0.45)]">
              Wear What
              <br />
              Defines You.
            </h1>

            <p className="mt-4 mb-7 text-white/95 font-medium text-sm sm:text-base max-w-[340px] leading-relaxed drop-shadow-[0_1px_6px_rgba(11,40,49,0.5)]">
              Everyday outfits crafted in 240+ GSM cotton for your stories, moods and journeys.
            </p>

            <Link
              to="/shop"
              onClick={() => triggerHaptic('light')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#0F3540] hover:bg-[#F7EEDB] font-bold text-xs sm:text-sm tracking-wide shadow-[0_10px_28px_rgba(11,40,49,0.28)] transition-all group"
            >
              <span>Shop Now</span>
              <ArrowRight size={15} className="transition-transform duration-150 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. CLEAN 4-COLUMN TRUST BAR
      ========================================================= */}
      <section className="bg-[#FAF6EE] border-b border-[#DDD3C5] py-5 sm:py-6">
        <div className="container-bingooo grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F7EEDB] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#0F3540]">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </div>
            <div>
              <p className="m-0 text-xs sm:text-[13px] font-bold text-[#171717]">Fast & Reliable Shipping</p>
              <p className="m-0 text-[11px] text-[#6F6A63]">Free pan-India prepaid delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F7EEDB] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#0F3540]">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </div>
            <div>
              <p className="m-0 text-xs sm:text-[13px] font-bold text-[#171717]">Secure Payments</p>
              <p className="m-0 text-[11px] text-[#6F6A63]">100% safe Razorpay & UPI</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F7EEDB] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#0F3540]">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </div>
            <div>
              <p className="m-0 text-xs sm:text-[13px] font-bold text-[#171717]">Easy Returns</p>
              <p className="m-0 text-[11px] text-[#6F6A63]">15-day hassle-free exchange</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#F7EEDB] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#0F3540]">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
            </div>
            <div>
              <p className="m-0 text-xs sm:text-[13px] font-bold text-[#171717]">Customer Support</p>
              <p className="m-0 text-[11px] text-[#6F6A63]">Daily 9 AM–9 PM concierge</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. FEATURED PICKS (Clean Rounded Product Grid)
      ========================================================= */}
      <section className="py-12 sm:py-16">
        <div className="container-bingooo">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-7">
            <div>
              <h2 className="m-0 font-script font-normal text-3xl sm:text-4xl text-[#0F3540]">
                Featured Picks
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#6F6A63]">
                Our most loved styles, handpicked for you.
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0F3540] hover:text-[#E6321C] transition-colors group"
            >
              <span>View All</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {displayFeaturedProducts.length === 0 ? (
            <div className="py-14 px-6 text-center bg-white rounded-2xl border border-[#DDD3C5] shadow-sm max-w-2xl mx-auto">
              <p className="text-sm font-bold text-[#171717] mb-1.5">
                New collection dropping soon
              </p>
              <p className="text-xs text-[#6F6A63]">
                Products added from the Admin Panel will appear here live.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
              {displayFeaturedProducts.map((prod) => (
                <article
                  key={prod.id}
                  className="bg-white rounded-2xl border border-[#DDD3C5] hover:border-[#0F3540]/45 shadow-[0_6px_20px_-12px_rgba(15,53,64,0.12)] hover:shadow-[0_14px_30px_-12px_rgba(15,53,64,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#F6F3EC] border-b border-[#DDD3C5]/50 p-2.5">
                    <button
                      onClick={(e) => toggleWishlist(prod.id, e)}
                      className="absolute right-2.5 top-2.5 w-8 h-8 rounded-full border border-[#DDD3C5] bg-white/95 grid place-items-center z-10 transition-transform active:scale-90 hover:border-[#E6321C] shadow-xs cursor-pointer"
                      aria-label="Add to wishlist"
                    >
                      <Heart
                        size={14}
                        className={wishlist[prod.id] ? 'fill-[#E6321C] text-[#E6321C]' : 'text-[#171717]'}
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
                          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                          onError={() => {
                            setFailedImages((prev) => ({ ...prev, [prod.id]: true }));
                          }}
                        />
                      ) : (
                        <ProductPlaceholder name={prod.name} category={prod.category} />
                      )}
                    </Link>
                  </div>

                  <div className="p-3.5 flex flex-col justify-between flex-1">
                    <div>
                      <p className="m-0 mb-1 text-xs sm:text-[13px] font-bold text-[#171717] truncate">
                        <Link to={prod.link} className="hover:text-[#0F3540] transition-colors">
                          {prod.name}
                        </Link>
                      </p>
                      <p className="m-0 text-xs sm:text-sm font-bold text-[#E6321C]">
                        {prod.price}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#F2EDE4]">
                      <div className="flex gap-1.5">
                        {prod.swatches.map((swatchColor, idx) => (
                          <span
                            key={idx}
                            className="w-3 h-3 rounded-full border border-black/20"
                            style={{ backgroundColor: swatchColor }}
                          />
                        ))}
                      </div>
                      <Link
                        to={prod.link}
                        className="text-[11px] font-semibold text-[#0F3540] hover:text-[#E6321C] transition-colors"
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
      </section>

      {/* =========================================================
          5. OUR STORY BANNER (Seamless Mist-to-Ridge Artwork)
      ========================================================= */}
      <section className="pb-12 sm:pb-16">
        <div className="container-bingooo">
          <div className="relative rounded-3xl overflow-hidden border border-[#DDD3C5] bg-[#FBF6EC] shadow-[0_12px_36px_-14px_rgba(15,53,64,0.14)] min-h-[300px] sm:min-h-[340px] flex items-center">
            <img
              src="/art/story-ridge.jpg"
              alt="Our Story — Bingooo traveler looking over misty valleys"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#FAF6EE]/95 via-[#FAF6EE]/75 to-transparent md:w-[62%] pointer-events-none"
            />

            <div className="relative z-10 p-7 sm:p-12 max-w-[500px]">
              <h2 className="m-0 font-script font-normal text-3xl sm:text-5xl text-[#0F3540] mb-3">
                Our Story
              </h2>
              <p className="text-xs sm:text-sm text-[#171717]/85 leading-relaxed mb-6 font-medium">
                Bingooo is more than a clothing brand — it&apos;s a way to express who you are. Craft-driven 240–280 GSM cotton inspired by everyday people, real stories, and the joy in small moments.
              </p>
              <Link
                to="/about"
                onClick={() => triggerHaptic('light')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/95 hover:bg-[#0F3540] text-[#0F3540] hover:text-white border border-[#0F3540]/25 text-xs font-bold tracking-wide shadow-xs transition-all group"
              >
                <span>Read More</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          6. CUSTOM STUDIO PROMO BANNER (Sky + Paper Card)
      ========================================================= */}
      <section className="relative py-10 sm:py-12 overflow-hidden border-y border-[#DDD3C5]">
        <img
          src="/art/promo-sky.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        <div className="container-bingooo relative z-10">
          <div className="max-w-3xl mx-auto bg-[#F7EEDB]/96 backdrop-blur-sm rounded-2xl border border-[#DDD3C5] shadow-[0_14px_40px_-10px_rgba(15,53,64,0.28)] px-6 sm:px-10 py-6 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
            <div>
              <span className="font-script text-xl sm:text-2xl text-[#0F3540] block leading-none mb-1">
                Custom Atelier Studio
              </span>
              <div className="flex flex-wrap items-baseline justify-center sm:justify-start gap-x-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#E6321C]">
                  Design Your Own
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#6F6A63]">
                  240+ GSM Heavyweight Blanks · Starting ₹699
                </span>
              </div>
            </div>

            <Link
              to="/customize"
              onClick={() => triggerHaptic('light')}
              className="px-6 py-3 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs sm:text-sm font-bold tracking-wide inline-flex items-center gap-2 shrink-0 shadow-md transition-all group"
            >
              <span>Launch Studio</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          7. REAL PEOPLE. REAL FITS. LOOKBOOK
      ========================================================= */}
      <section className="py-12 sm:py-16 bg-[#F7EEDB]">
        <div className="container-bingooo">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-7">
            <div>
              <h2 className="m-0 font-script font-normal text-3xl sm:text-4xl text-[#0F3540]">
                Real People. Real Fits.
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#6F6A63]">
                Tag <span className="font-bold text-[#0F3540]">{BINGOOO_INSTAGRAM_HANDLE}</span> to be featured in our lookbook.
              </p>
            </div>

            <a
              href={BINGOOO_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0F3540] hover:text-[#E6321C] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Follow on Instagram →</span>
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {COMMUNITY_FITS.map((fit, idx) => (
              <div
                key={fit.id}
                className="relative group rounded-2xl overflow-hidden bg-white border border-[#DDD3C5] shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedFitIndex(idx);
                }}
              >
                <div className="w-full aspect-[4/5] overflow-hidden relative">
                  <Picture
                    image={fit.image}
                    sizes="(min-width: 1488px) 226px, (min-width: 1024px) calc(16.67vw - 22px), (min-width: 640px) calc(33.33vw - 23px), calc(50vw - 26px)"
                    alt={fit.alt}
                    className={`w-full h-full object-cover ${fit.objectPos || 'object-center'} transition-transform duration-500 ease-out group-hover:scale-105`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F3540]/85 via-[#0F3540]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-semibold tracking-wider uppercase bg-white/95 text-[#0F3540] px-2 py-0.5 rounded-full">
                        {fit.badge}
                      </span>
                      <span className="w-6 h-6 rounded-full bg-white/95 text-[#0F3540] flex items-center justify-center">
                        <Maximize2 className="w-3 h-3" />
                      </span>
                    </div>

                    <div>
                      <h3 className="m-0 text-white text-xs font-bold line-clamp-1">{fit.title}</h3>
                      <p className="m-0 text-[#F7EEDB] text-[10px] line-clamp-1">{fit.subtitle}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox for Full Clarity View */}
      {selectedFitIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0B2831]/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none"
          onClick={() => setSelectedFitIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={() => setSelectedFitIndex(null)}
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full border border-white/30 bg-[#0F3540] hover:bg-[#E6321C] text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close image viewer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
              setSelectedFitIndex((prev) => (prev !== null ? (prev === 0 ? COMMUNITY_FITS.length - 1 : prev - 1) : null));
            }}
            className="absolute left-3 sm:left-6 z-20 w-10 h-10 rounded-full border border-white/30 bg-[#0F3540] hover:bg-white hover:text-[#0F3540] text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
              setSelectedFitIndex((prev) => (prev !== null ? (prev === COMMUNITY_FITS.length - 1 ? 0 : prev + 1) : null));
            }}
            className="absolute right-3 sm:right-6 z-20 w-10 h-10 rounded-full border border-white/30 bg-[#0F3540] hover:bg-white hover:text-[#0F3540] text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="max-w-5xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <div className="relative max-h-[76vh] flex items-center justify-center overflow-hidden rounded-2xl border border-white/25 shadow-2xl">
              <Picture
                key={selectedFitIndex}
                image={COMMUNITY_FITS[selectedFitIndex].image}
                sizes={`${COMMUNITY_FITS[selectedFitIndex].image.width}px`}
                loading="eager"
                alt={COMMUNITY_FITS[selectedFitIndex].alt}
                className="max-h-[76vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="w-full max-w-2xl mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-white px-2">
              <div className="text-center sm:text-left">
                <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#F7EEDB] uppercase block">
                  {COMMUNITY_FITS[selectedFitIndex].badge} • {selectedFitIndex + 1} / {COMMUNITY_FITS.length}
                </span>
                <span className="text-sm sm:text-base font-bold text-white block">
                  {COMMUNITY_FITS[selectedFitIndex].title}
                </span>
                <span className="text-[11px] text-white/75">
                  {COMMUNITY_FITS[selectedFitIndex].subtitle}
                </span>
              </div>

              <a
                href={BINGOOO_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-[#E6321C] hover:bg-[#B91F12] text-white text-xs font-bold tracking-wide inline-flex items-center gap-2 shadow-sm shrink-0 transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Follow {BINGOOO_INSTAGRAM_HANDLE}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
