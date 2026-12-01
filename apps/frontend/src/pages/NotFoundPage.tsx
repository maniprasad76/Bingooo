import { useState } from 'react';
import { Picture } from '../components/ui/Picture';
import { IMAGES } from '../lib/images';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Phone,
  ArrowRight,
  ShoppingBag,
  Package,
  Ruler,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { getWhatsAppUrl } from '../lib/social';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { useProducts } from '../hooks/useProducts';
import { resolveImageUrl } from '../lib/utils';


export function NotFoundPage() {
  // Picks come from the live catalog; the shelf is hidden while the store has no products.
  const { data: picksData } = useProducts({ limit: 4 });
  const suggestions = (picksData?.data ?? []).slice(0, 4).map((p: any) => ({
    id: String(p.id),
    name: p.title || p.name,
    price: `₹${Number(p.base_price ?? p.basePrice ?? 0).toLocaleString('en-IN')}`,
    spec: p.fabric || p.category?.name || '',
    image: resolveImageUrl(p.images?.[0]?.url || p.image_url || ''),
    link: `/product/${p.slug || p.id}`,
    badge: p.bestseller ? 'BESTSELLER' : p.badge_text || p.category?.name || 'NEW',
  }));
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('light');
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <main className="bg-[#F7EEDB] text-[#171717] font-sans antialiased selection:bg-[#E6321C] selection:text-white">
      <SEO
        title="Page Not Found (404) — BINGOOO Atelier"
        description="The garment or page you are looking for has been archived or does not exist. Explore our 240 GSM heavyweight collection or return to the Bingooo atelier."
        noindex={true}
      />

      {/* =======================================================
           TOP BREADCRUMB & ROUTE ARCHIVE STATUS
      ======================================================= */}
      <div className="border-b border-[#DDD3C5] bg-[#EDE0CC]/60 px-4 sm:px-8 py-3 text-[11px]">
        <div className="container-bingooo flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono uppercase tracking-wider text-[#6F6A63]">
            <Link to="/" className="py-1.5 hover:text-[#171717] transition-colors">HOME</Link>
            <span>/</span>
            <span className="text-[#6F6A63]">ATELIER NAVIGATION</span>
            <span>/</span>
            <span className="text-[#E6321C] font-bold">[ 404 ROUTE ARCHIVED ]</span>
          </nav>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#171717] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#E6321C] animate-pulse" />
            <span>ROUTE ARCHIVED • ATELIER DISCOVERY ENGINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* =======================================================
           EDITORIAL SPLIT HERO SECTION
      ======================================================= */}
      <section className="min-h-[560px] lg:min-h-[620px] grid grid-cols-1 lg:grid-cols-[48%_52%] border-b border-[#DDD3C5]">
        {/* Left Editorial Copy */}
        <div className="flex flex-col justify-center py-12 px-6 sm:px-10 lg:py-[clamp(50px,7vw,100px)] lg:px-[clamp(30px,5vw,80px)] bg-[#F7EEDB]">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#FAF6EE] border border-[#DDD3C5] text-[#0F3540] text-[10px] font-bold tracking-[0.18em] uppercase rounded-full mb-4">
            <Compass className="w-3.5 h-3.5 text-[#E6321C]" />
            <span>Error Code 404 • Route Not Found</span>
          </div>

          <h1 className="my-2 mb-5 font-script text-[clamp(40px,5.5vw,76px)] leading-[1.04] text-[#0F3540]">
            <span className="block text-[#0F3540]/60 text-lg sm:text-xl font-sans font-bold uppercase tracking-widest mb-1">
              [ 404 Not Found ]
            </span>
            <span className="block">Off the Cutting Room Floor.</span>
            <span className="block text-[#E6321C]">A Fresh Fit Awaits.</span>
          </h1>

          <p className="max-w-[480px] m-0 mb-6 text-[#6F6A63] text-[13px] leading-[1.8]">
            The garment link, design file, or page you were seeking has been moved or retired from our current drop cycle. Discover our ready-to-wear catalog or create a custom piece in our studio.
          </p>

          {/* Quick Search Form */}
          <form onSubmit={handleSearchSubmit} className="max-w-[440px] mb-8 flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tees, hoodies, acid wash..."
                className="w-full h-12 px-4 bg-white border border-[#DDD3C5] text-xs text-[#171717] placeholder:text-[#999] outline-none focus:border-[#0F3540] rounded-full shadow-xs"
              />
              <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6F6A63] pointer-events-none" />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-semibold h-12 px-6 shrink-0 transition-colors cursor-pointer shadow-sm"
            >
              Search →
            </button>
          </form>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              onClick={() => triggerHaptic('light')}
              className="rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Shop Collection</span>
            </Link>

            <Link
              to="/"
              onClick={() => triggerHaptic('light')}
              className="rounded-full border border-[#DDD3C5] bg-white hover:bg-[#FAF6EE] text-[#0F3540] px-6 py-3 text-xs font-semibold transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>

        {/* Right Imagery Banner */}
        <div className="relative min-h-[360px] sm:min-h-[460px] lg:min-h-full overflow-hidden bg-[#0F3540]">
          <Picture
            image={IMAGES.realFit5}
            sizes="(min-width: 1024px) 52vw, 100vw"
            loading="eager"
            alt="Bingooo atelier streetwear archive"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F3540]/85 via-transparent to-black/15" />

          {/* Overlay Atelier Stamp */}
          <div className="absolute bottom-6 left-6 right-6 p-5 bg-[#0F3540]/90 backdrop-blur-md border border-white/15 text-white rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F7EEDB]/80 mb-1">
                Srikakulam Workshop • Curated Selection
              </div>
              <div className="font-script text-xl text-white">
                Explore Heavyweight Streetwear Essentials
              </div>
            </div>
            <div className="text-[10px] font-semibold text-[#F7EEDB]/80 uppercase tracking-widest self-end sm:self-center">
              100% Combed Cotton
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           TEAL PUNCHLINE BANNER
      ======================================================= */}
      <section className="py-16 lg:py-20 px-5 bg-[#0F3540] text-white text-center border-b border-[#DDD3C5]">
        <div className="container-bingooo max-w-[850px] mx-auto">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#F7EEDB]/75 mb-3">
            Explore the Atelier
          </div>

          <h2 className="m-0 font-script text-[clamp(32px,5vw,60px)] leading-[1.08] text-white">
            Not every path is straight.<br />
            Find your next <span className="text-[#F7EEDB]">signature fit.</span>
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-3 mt-8 text-xs font-semibold uppercase tracking-wider text-[#F7EEDB]/85">
            <Link to="/shop" className="hover:text-white underline">Shop All Tees</Link>
            <span>•</span>
            <Link to="/size-guide" className="hover:text-white underline">Size &amp; Fit Guide</Link>
            <span>•</span>
            <Link to="/track-order" className="hover:text-white underline">Track Order</Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           POPULAR ATELIER PICKS SHELF
      ======================================================= */}
      <section className="py-20 lg:py-24 bg-[#F7EEDB] border-b border-[#DDD3C5]">
        <div className="container-bingooo">
          {suggestions.length > 0 && (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-10 pb-4 border-b border-[#DDD3C5]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6321C] mb-1">
                    Curated Picks
                  </div>
                  <h2 className="m-0 font-script text-3xl sm:text-4xl text-[#0F3540]">
                    Trending at the Atelier
                  </h2>
                </div>
                <Link
                  to="/shop"
                  onClick={() => triggerHaptic('light')}
                  className="text-xs font-semibold text-[#0F3540] hover:text-[#E6321C]"
                >
                  View Full Catalog →
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {suggestions.map((item) => (
                  <article key={item.id} className="group flex flex-col bg-white border border-[#DDD3C5] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#0F3540]/40 transition-all">
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#FAF6EE]">
                      <Link to={item.link} className="block h-full w-full">
                        <img loading="lazy" decoding="async"
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
                        />
                      </Link>
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#0F3540] text-white text-[9px] font-bold uppercase tracking-wider">
                        {item.badge}
                      </div>
                    </div>

                    <div className="p-4 flex flex-col justify-between flex-1">
                      <div>
                        <span className="text-[10px] font-medium uppercase text-[#6F6A63] block mb-1">
                          {item.spec}
                        </span>
                        <h3 className="m-0 text-xs sm:text-sm font-bold text-[#171717]">
                          <Link to={item.link} className="hover:text-[#0F3540] transition-colors">
                            {item.name}
                          </Link>
                        </h3>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#DDD3C5]/60 flex items-center justify-between">
                        <span className="font-bold text-sm text-[#E6321C]">
                          {item.price}
                        </span>
                        <Link
                          to={item.link}
                          className="text-[11px] font-bold text-[#0F3540] hover:underline"
                        >
                          View →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Direct Concierge Strip */}
          <div className="mt-14 p-6 sm:p-8 border border-[#DDD3C5] bg-[#FAF6EE] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6321C] mb-1">
                Need Assistance?
              </div>
              <h3 className="font-script text-xl sm:text-2xl text-[#0F3540] m-0">
                Talk to our atelier coordinators in Srikakulam
              </h3>
              <p className="text-xs text-[#6F6A63] mt-1">
                We will help you locate archived designs, check order statuses, or draft custom apparel ideas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={getWhatsAppUrl('Hi Bingooo, I reached the 404 page and need help locating a product or order.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-semibold h-10 px-5 inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Concierge</span>
              </a>

              <a
                href="tel:+917981787317"
                onClick={() => triggerHaptic('light')}
                className="rounded-full border border-[#DDD3C5] bg-white hover:bg-[#FAF6EE] text-[#0F3540] text-xs font-semibold h-10 px-5 inline-flex items-center gap-2 transition-colors"
              >
                <Phone size={13} className="text-[#E6321C]" />
                <span>+91 79817 87317</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           QUICK DIRECTORY SHORTCUTS
      ======================================================= */}
      <section className="py-14 bg-[#F7EEDB]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/size-guide"
              className="p-6 bg-white border border-[#DDD3C5] rounded-2xl hover:border-[#0F3540]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Ruler className="w-5 h-5 text-[#E6321C]" />
                <div>
                  <div className="font-bold text-xs text-[#0F3540]">Size &amp; Fit Guide</div>
                  <div className="text-[11px] text-[#6F6A63]">Precision garment measurements</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#6F6A63]" />
            </Link>

            <Link
              to="/shipping-policy"
              className="p-6 bg-white border border-[#DDD3C5] rounded-2xl hover:border-[#0F3540]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-[#0F3540]" />
                <div>
                  <div className="font-bold text-xs text-[#0F3540]">Shipping &amp; Delivery</div>
                  <div className="text-[11px] text-[#6F6A63]">Pan-India courier schedules</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#6F6A63]" />
            </Link>

            <Link
              to="/returns-refunds"
              className="p-6 bg-white border border-[#DDD3C5] rounded-2xl hover:border-[#0F3540]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#238636]" />
                <div>
                  <div className="font-bold text-xs text-[#0F3540]">Returns &amp; Refunds</div>
                  <div className="text-[11px] text-[#6F6A63]">7-day doorstep size exchange</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#6F6A63]" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
