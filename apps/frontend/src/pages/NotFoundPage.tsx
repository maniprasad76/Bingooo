import { useState } from 'react';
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
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white">
      <SEO
        title="Page Not Found (404) — BINGOOO Atelier"
        description="The garment or page you are looking for has been archived or does not exist. Explore our 240 GSM heavyweight collection or return to the Bingooo atelier."
        noindex={true}
      />

      {/* =======================================================
           TOP BREADCRUMB & ROUTE ARCHIVE STATUS
      ======================================================= */}
      <div className="border-b border-[#E5E5E5] bg-[#F5F5F5]/60 px-4 sm:px-8 py-3 text-[11px]">
        <div className="container-bingooo flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono uppercase tracking-wider text-[#737373]">
            <Link to="/" className="py-1.5 hover:text-[#111111] transition-colors">HOME</Link>
            <span>/</span>
            <span className="text-[#737373]">ATELIER NAVIGATION</span>
            <span>/</span>
            <span className="text-[#111111] font-bold">[ 404 ROUTE ARCHIVED ]</span>
          </nav>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-[#111111] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#111111] animate-pulse" />
            <span>ROUTE ARCHIVED • ATELIER DISCOVERY ENGINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* =======================================================
           EDITORIAL SPLIT HERO SECTION
      ======================================================= */}
      <section className="min-h-[560px] lg:min-h-[620px] grid grid-cols-1 lg:grid-cols-[48%_52%] border-b border-[#E5E5E5]">
        {/* Left Editorial Copy */}
        <div className="flex flex-col justify-center py-12 px-6 sm:px-10 lg:py-[clamp(50px,7vw,100px)] lg:px-[clamp(30px,5vw,80px)] bg-[#FFFFFF]">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] text-[10px] font-bold tracking-[0.18em] uppercase rounded-full mb-4">
            <Compass className="w-3.5 h-3.5 text-[#111111]" />
            <span>Error Code 404 • Route Not Found</span>
          </div>

          <h1 className="my-2 mb-5 font-heading font-bold tracking-tight text-[clamp(40px,5.5vw,76px)] leading-[1.04] text-[#111111]">
            <span className="block text-[#111111]/60 text-lg sm:text-xl font-sans font-bold uppercase tracking-widest mb-1">
              [ 404 Not Found ]
            </span>
            <span className="block">Off the Cutting Room Floor.</span>
            <span className="block text-[#111111]">A Fresh Fit Awaits.</span>
          </h1>

          <p className="max-w-[480px] m-0 mb-6 text-[#737373] text-[13px] leading-[1.8]">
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
                className="w-full h-12 px-4 bg-white border border-[#E5E5E5] text-xs text-[#111111] placeholder:text-[#999] outline-none focus:border-[#111111] rounded-full shadow-xs"
              />
              <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold h-12 px-6 shrink-0 transition-colors cursor-pointer shadow-sm"
            >
              Search →
            </button>
          </form>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              onClick={() => triggerHaptic('light')}
              className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-6 py-3 text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Shop Collection</span>
            </Link>

            <Link
              to="/"
              onClick={() => triggerHaptic('light')}
              className="rounded-full border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#111111] px-6 py-3 text-xs font-semibold transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>

        <div className="relative min-h-[260px] lg:min-h-full bg-[#111111] text-white p-8 sm:p-12 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-neutral-800">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
            ERROR 404
          </div>
          <div className="my-auto py-6">
            <div className="text-6xl sm:text-7xl font-extrabold tracking-tighter text-white">404</div>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-sm">
              Explore Heavyweight Streetwear Essentials &amp; Custom Studio.
            </p>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
            100% Combed Cotton
          </div>
        </div>
      </section>

      {/* =======================================================
           TEAL PUNCHLINE BANNER
      ======================================================= */}
      <section className="py-16 lg:py-20 px-5 bg-[#111111] text-white text-center border-b border-[#E5E5E5]">
        <div className="container-bingooo max-w-[850px] mx-auto">
          <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FFFFFF]/75 mb-3">
            Explore the Atelier
          </div>

          <h2 className="m-0 font-heading font-bold tracking-tight text-[clamp(32px,5vw,60px)] leading-[1.08] text-white">
            Not every path is straight.<br />
            Find your next <span className="text-[#FFFFFF]">signature fit.</span>
          </h2>

          <div className="flex flex-wrap justify-center items-center gap-3 mt-8 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF]/85">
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
      <section className="py-20 lg:py-24 bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="container-bingooo">
          {suggestions.length > 0 && (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-10 pb-4 border-b border-[#E5E5E5]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111] mb-1">
                    Curated Picks
                  </div>
                  <h2 className="m-0 font-heading font-bold tracking-tight text-3xl sm:text-4xl text-[#111111]">
                    Trending at the Atelier
                  </h2>
                </div>
                <Link
                  to="/shop"
                  onClick={() => triggerHaptic('light')}
                  className="text-xs font-semibold text-[#111111] hover:text-[#111111]"
                >
                  View Full Catalog →
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {suggestions.map((item) => (
                  <article key={item.id} className="group flex flex-col bg-white border border-[#E5E5E5] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#111111]/40 transition-all">
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#FAFAFA]">
                      <Link to={item.link} className="block h-full w-full">
                        <img loading="lazy" decoding="async"
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
                        />
                      </Link>
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-[9px] font-bold uppercase tracking-wider">
                        {item.badge}
                      </div>
                    </div>

                    <div className="p-4 flex flex-col justify-between flex-1">
                      <div>
                        <span className="text-[10px] font-medium uppercase text-[#737373] block mb-1">
                          {item.spec}
                        </span>
                        <h3 className="m-0 text-xs sm:text-sm font-bold text-[#111111]">
                          <Link to={item.link} className="hover:text-[#111111] transition-colors">
                            {item.name}
                          </Link>
                        </h3>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#E5E5E5]/60 flex items-center justify-between">
                        <span className="font-bold text-sm text-[#111111]">
                          {item.price}
                        </span>
                        <Link
                          to={item.link}
                          className="text-[11px] font-bold text-[#111111] hover:underline"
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
          <div className="mt-14 p-6 sm:p-8 border border-[#E5E5E5] bg-[#FAFAFA] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#111111] mb-1">
                Need Assistance?
              </div>
              <h3 className="font-heading font-bold tracking-tight text-xl sm:text-2xl text-[#111111] m-0">
                Talk to our atelier coordinators in Srikakulam
              </h3>
              <p className="text-xs text-[#737373] mt-1">
                We will help you locate archived designs, check order statuses, or draft custom apparel ideas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={getWhatsAppUrl('Hi Bingooo, I reached the 404 page and need help locating a product or order.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('light')}
                className="rounded-full bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold h-10 px-5 inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#111111]" />
                <span>WhatsApp Concierge</span>
              </a>

              <a
                href="tel:+917981787317"
                onClick={() => triggerHaptic('light')}
                className="rounded-full border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#111111] text-xs font-semibold h-10 px-5 inline-flex items-center gap-2 transition-colors"
              >
                <Phone size={13} className="text-[#111111]" />
                <span>+91 79817 87317</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           QUICK DIRECTORY SHORTCUTS
      ======================================================= */}
      <section className="py-14 bg-[#FFFFFF]">
        <div className="container-bingooo">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/size-guide"
              className="p-6 bg-white border border-[#E5E5E5] rounded-2xl hover:border-[#111111]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Ruler className="w-5 h-5 text-[#111111]" />
                <div>
                  <div className="font-bold text-xs text-[#111111]">Size &amp; Fit Guide</div>
                  <div className="text-[11px] text-[#737373]">Precision garment measurements</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#737373]" />
            </Link>

            <Link
              to="/shipping-policy"
              className="p-6 bg-white border border-[#E5E5E5] rounded-2xl hover:border-[#111111]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-[#111111]" />
                <div>
                  <div className="font-bold text-xs text-[#111111]">Shipping &amp; Delivery</div>
                  <div className="text-[11px] text-[#737373]">Pan-India courier schedules</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#737373]" />
            </Link>

            <Link
              to="/returns-refunds"
              className="p-6 bg-white border border-[#E5E5E5] rounded-2xl hover:border-[#111111]/40 hover:shadow-md transition-all flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#111111]" />
                <div>
                  <div className="font-bold text-xs text-[#111111]">Returns &amp; Refunds</div>
                  <div className="text-[11px] text-[#737373]">7-day doorstep size exchange</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#737373]" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;
