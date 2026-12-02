import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X, Truck, ShieldCheck, RotateCcw, Sparkles } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/catalog/ProductCard';
import { triggerHaptic } from '../lib/native/capacitorBridge';

const TRENDING_TAGS = [
  'Oversized Tees',
  'Heavyweight Fleece',
  'Puff Print',
  'Custom Studio',
  'Drop 01',
  'French Terry',
  'Acid Wash',
  'Cargo Pants',
];

const CATEGORY_TABS = [
  { id: 'all', label: 'All Garments' },
  { id: 't-shirts', label: 'T-Shirts' },
  { id: 'hoodies', label: 'Hoodies' },
  { id: 'cargos', label: 'Pants & Cargos' },
  { id: 'custom', label: 'Customizable' },
] as const;

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Sync the input when the URL query changes (adjusted during render)
  const [syncedQuery, setSyncedQuery] = useState(initialQuery);
  if (initialQuery !== syncedQuery) {
    setSyncedQuery(initialQuery);
    setSearchQuery(initialQuery);
  }

  // Query products with search filter
  const { data, isLoading } = useProducts({
    search: searchQuery.trim(),
    limit: 40,
  });

  const products: any[] = useMemo(() => (Array.isArray(data) ? data : data?.data || []), [data]);

  // Filter by category tab if selected
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    if (selectedCategory === 'custom') {
      return products.filter((p: any) => p.customization_enabled || p.customizationEnabled);
    }
    return products.filter((p: any) => {
      const slug = p.category?.slug?.toLowerCase() || '';
      const tags = (p.tags || []).map((t: string) => t.toLowerCase());
      return slug.includes(selectedCategory) || tags.some((t: string) => t.includes(selectedCategory));
    });
  }, [products, selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('medium');
    setSearchParams(searchQuery.trim() ? { q: searchQuery.trim() } : {});
  };

  const handleTagClick = (tag: string) => {
    triggerHaptic('selection');
    setSearchQuery(tag);
    setSearchParams({ q: tag });
  };

  const clearSearch = () => {
    triggerHaptic('light');
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <main className="bg-[#FFFFFF] text-[#111111] font-sans antialiased min-h-screen">
      <SEO
        title={searchQuery ? `Search: "${searchQuery}" — BINGOOO` : 'Search Archive — BINGOOO'}
        description="Search across Bingooo: heavyweight 240 GSM tees, oversized streetwear hoodies, custom blanks, and limited edition drops."
        canonical="https://www.bingooo.co.in/search"
      />

      {/* =======================================================
           HERO SECTION (Matching AboutPage Spacing & Layout)
      ======================================================= */}
      <section className="min-h-[500px] lg:min-h-[560px] grid grid-cols-1 lg:grid-cols-[50%_50%] bg-[#FFFFFF] border-b border-[#E5E5E5]">
        <div className="flex flex-col justify-center py-[50px] px-6 sm:px-10 lg:py-[clamp(45px,6vw,90px)] lg:px-[clamp(25px,6vw,90px)]">
          <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-3">
            Bingooo / Search Archive
          </div>

          <h1 className="my-2 mb-4 font-heading font-bold tracking-tight text-5xl sm:text-6xl lg:text-7xl leading-[1.02] text-[#111111]">
            <span className="block">Find Your</span>
            <span className="block text-[#111111]">Perfect Fit.</span>
          </h1>

          <p className="max-w-[440px] m-0 mb-[25px] text-[#737373] text-[13px] leading-[1.8]">
            Search across our entire archive of heavyweight 240 GSM tees, structural fleece hoodies, relaxed trousers, and custom blanks.
          </p>

          {/* Interactive Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-[480px] w-full mb-4">
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search styles, fabric, drops, or custom blanks…"
                className="w-full h-[52px] sm:h-[56px] pl-12 pr-12 bg-white border border-[#E5E5E5] text-[13px] text-[#111111] placeholder:text-[#8c867e] focus:border-[#111111] focus:ring-2 focus:ring-[#111111]/15 outline-none rounded-full transition-colors shadow-xs"
                autoFocus={!initialQuery}
              />
              <SearchIcon
                size={18}
                className="absolute left-4 text-[#111111] pointer-events-none stroke-[1.8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-4 text-[#737373] hover:text-[#111111] transition-colors p-1"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </form>

          {/* Trending Searches Tags */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#737373] mr-1">
              Popular:
            </span>
            {TRENDING_TAGS.slice(0, 5).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border transition-colors cursor-pointer ${searchQuery.toLowerCase() === tag.toLowerCase()
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white/80 hover:bg-white text-[#111111] border-[#E5E5E5]'
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FAFAFA] border-t lg:border-t-0 lg:border-l border-[#E5E5E5] p-8 sm:p-12 flex flex-col justify-between min-h-[260px]">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
            BINGOOO CATALOG
          </div>
          <div className="my-auto py-6">
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              {filteredProducts.length} Results
            </div>
            <p className="mt-2 text-xs text-[#737373]">
              Instant keyword search across tees, hoodies, polos &amp; custom garments.
            </p>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#111111]">
            LIVE ARCHIVE SEARCH
          </div>
        </div>
      </section>

      {/* =======================================================
           STATEMENT BANNER
      ======================================================= */}
      <section className="py-[clamp(56px,7vw,96px)] px-5 bg-[#111111] text-white text-center">
        <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FFFFFF]/75 mb-3">
          Catalog Exploration
        </div>

        <h2 className="max-w-[950px] mx-auto m-0 font-heading font-bold tracking-tight text-[clamp(36px,6vw,72px)] leading-[1.06] text-white">
          Search the <span className="text-[#FFFFFF]">Archive.</span><br />
          Find What <span className="text-[#111111]">Defines</span> You.
        </h2>
      </section>

      {/* =======================================================
           NUMBERS / METRICS STRIP
      ======================================================= */}
      <section className="py-8 bg-[#FFFFFF]">
        <div className="container-bingooo">
          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-b border-[#E5E5E5]">
            <div className="p-[25px_20px] border-b sm:border-b-0 sm:border-r border-[#E5E5E5]">
              <div className="text-[clamp(32px,3.5vw,52px)] font-extrabold tracking-[-0.06em]">
                {filteredProducts.length}
              </div>
              <div className="mt-[5px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                {searchQuery ? 'Matches Found' : 'Archive Pieces'}
              </div>
            </div>

            <div className="p-[25px_20px] border-b sm:border-b-0 md:border-r border-[#E5E5E5]">
              <div className="text-[clamp(32px,3.5vw,52px)] font-extrabold tracking-[-0.06em]">
                240 GSM
              </div>
              <div className="mt-[5px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Super-Combed Cotton
              </div>
            </div>

            <div className="p-[25px_20px] border-r border-[#E5E5E5]">
              <div className="text-[clamp(32px,3.5vw,52px)] font-extrabold tracking-[-0.06em]">
                3-5 DAYS
              </div>
              <div className="mt-[5px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Express Transit India
              </div>
            </div>

            <div className="p-[25px_20px]">
              <div className="text-[clamp(32px,3.5vw,52px)] font-extrabold tracking-[-0.06em] text-[#111111]">
                FREE
              </div>
              <div className="mt-[5px] text-[#737373] text-[9px] font-semibold uppercase tracking-[0.12em]">
                Shipping On All Orders
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           SEARCH RESULTS SECTION
      ======================================================= */}
      <section className="py-[clamp(60px,8vw,110px)]" id="search-results">
        <div className="container-bingooo">
          {/* Header & Tabs */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 pb-4 border-b border-[#E5E5E5]">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#737373] mb-1.5">
                {searchQuery ? `Search: "${searchQuery}"` : 'Catalog Archive'}
              </div>
              <h2 className="m-0 font-heading font-bold tracking-tight text-[clamp(28px,4vw,44px)] text-[#111111]">
                {searchQuery
                  ? `Found ${filteredProducts.length} ${filteredProducts.length === 1 ? 'Garment' : 'Garments'}`
                  : 'Featured Pieces'}
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setSelectedCategory(tab.id);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${isActive
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white hover:bg-[#FAFAFA] text-[#111111] border-[#E5E5E5]'
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Grid / Loading / Empty */}
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="inline-block w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Searching archive…</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 px-6 text-center bg-[#FAFAFA] border border-[#E5E5E5] rounded-2xl max-w-[700px] mx-auto shadow-sm">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#111111] shadow-xs">
                <SearchIcon size={24} className="stroke-[1.8]" />
              </div>
              <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#111111] mb-2">
                Zero Results
              </div>
              <h3 className="font-heading font-bold tracking-tight text-[clamp(24px,3.5vw,36px)] text-[#111111] mb-3">
                No Pieces Match "{searchQuery}"
              </h3>
              <p className="max-w-[420px] mx-auto text-xs text-[#737373] leading-relaxed mb-6">
                Try searching for generic terms like "tee", "hoodie", "oversized", or browse our full collection below.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={clearSearch}
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#262626] transition-colors cursor-pointer"
                >
                  Clear Search Filter
                </button>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-white border border-[#E5E5E5] text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-[#FAFAFA] transition-colors"
                >
                  Explore Full Catalog →
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((prod: any) => (
                <ProductCard
                  key={prod.id}
                  id={prod.id}
                  title={prod.title}
                  slug={prod.slug}
                  basePrice={prod.base_price || prod.basePrice || 999}
                  compareAtPrice={prod.compare_at_price || prod.compareAtPrice}
                  customizationEnabled={prod.customization_enabled || prod.customizationEnabled}
                  category={prod.category}
                  variants={prod.variants}
                  images={prod.images}
                  bestseller={prod.bestseller}
                  saleTag={prod.sale_tag || prod.saleTag}
                  badgeText={prod.badge_text || prod.badgeText}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-[#E5E5E5] bg-[#111111] text-white py-14 sm:py-16">
        <div className="container-bingooo flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-neutral-400 mb-2">
              Atelier Drops
            </div>
            <h2 className="m-0 font-heading font-bold text-3xl sm:text-4xl leading-tight text-white">
              Heavyweight Streetwear.
            </h2>
            <p className="max-w-lg mt-3 mb-0 text-neutral-400 text-xs sm:text-sm leading-relaxed">
              240 GSM combed cotton tees, engineered drop-shoulder fits, and ribbed collars built for everyday wear.
            </p>
          </div>

          <div>
            <Link
              to="/shop"
              onClick={() => triggerHaptic('medium')}
              className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAFAFA] hover:-translate-y-0.5 transition-all shadow-sm"
            >
              Browse Ready-to-Wear →
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
           TRUST STRIP (Matching AboutPage / FAQ)
      ======================================================= */}
      <section className="border-t border-b border-[#E5E5E5] py-7 bg-[#FAFAFA]">
        <div className="container-bingooo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <Truck size={24} className="text-[#111111] shrink-0 stroke-[1.5]" />
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111]">Fast Shipping</div>
                <div className="text-[10px] text-[#737373]">Free delivery on prepaid orders</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <RotateCcw size={24} className="text-[#111111] shrink-0 stroke-[1.5]" />
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111]">Easy Returns</div>
                <div className="text-[10px] text-[#737373]">7-day doorstep exchange</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck size={24} className="text-[#111111] shrink-0 stroke-[1.5]" />
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111]">Quality Assured</div>
                <div className="text-[10px] text-[#737373]">240 GSM combed cotton</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Sparkles size={24} className="text-[#111111] shrink-0 stroke-[1.5]" />
              <div>
                <div className="text-[10px] font-bold uppercase text-[#111111]">Custom Studio</div>
                <div className="text-[10px] text-[#737373]">Printed on demand</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
           FINAL CTA BANNER
      ======================================================= */}
      <section className="py-[85px] px-5 bg-[#111111] text-white text-center">
        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/80 mb-2">
          Explore the Archive
        </div>

        <h2 className="my-2 mb-[20px] font-heading font-bold tracking-tight text-[clamp(38px,6vw,70px)] leading-[1.04] text-white">
          Discover All<br />
          Collections.
        </h2>

        <p className="max-w-[420px] mx-auto mb-[28px] text-[#FFFFFF]/85 text-[13px] leading-[1.7]">
          Browse all seasonal drops, oversized graphic tees, and heavyweight winter essentials.
        </p>

        <Link
          to="/shop"
          onClick={() => triggerHaptic('medium')}
          className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider hover:bg-[#FAFAFA] transition-colors shadow-sm"
        >
          Explore Catalog →
        </Link>
      </section>
    </main>
  );
}

export default SearchPage;
