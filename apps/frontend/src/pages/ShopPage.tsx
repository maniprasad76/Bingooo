import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useParams } from 'react-router-dom';
import { Heart, Check, Star, SlidersHorizontal, ArrowUpDown, Sparkles } from 'lucide-react';
import { SEO } from '../components/common/SEO';
import { generateItemListSchema } from '../lib/seo/schema';
import { useProducts, useCategories } from '../hooks/useProducts';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { getWhatsAppUrl } from '../lib/social';
import { SITE_URL, categorySeoDescription, categorySeoTitle, categoryUrl } from '../lib/seo/catalog-seo.mjs';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { triggerHaptic } from '../lib/native/capacitorBridge';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { prefetchProduct } from '../lib/utils/preloader';
import { ProductPlaceholder } from '../components/ui/ProductPlaceholder';
import { resolveImageUrl } from '../lib/utils';

interface ShopProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  price: number;
  mrp?: number;
  discount?: string;
  rating: number;
  reviewsCount: number;
  image: string;
  badge?: string;
  badgeType?: 'red' | 'black' | 'light';
  stock?: string;
  colors?: string[];
  sizes: string[];
  tags?: string[];
  isNew?: boolean;
  isBestseller?: boolean;
}

const DEFAULT_SHOP_PRODUCTS: ShopProduct[] = [];


const CATEGORY_TABS = [
  { label: 'All', slug: 'all' },
  { label: 'T-Shirts', slug: 't-shirts' },
  { label: 'Oversized', slug: 'oversized' },
  { label: 'Hoodies', slug: 'hoodies' },
  { label: 'Shirts', slug: 'shirts' },
  { label: 'Bottoms', slug: 'bottoms' },
  { label: 'New Arrivals', slug: 'new-arrivals' },
];

const FILTER_CATEGORIES = [
  { label: 'T-Shirts', slug: 't-shirts' },
  { label: 'Oversized', slug: 'oversized' },
  { label: 'Hoodies', slug: 'hoodies' },
  { label: 'Shirts', slug: 'shirts' },
  { label: 'Bottoms', slug: 'bottoms' },
];

const FILTER_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const FILTER_COLORS = [
  { name: 'Black', hex: '#171717' },
  { name: 'White', hex: '#FFFFFF', isWhite: true },
  { name: 'Beige', hex: '#D9CBB8' },
  { name: 'Grey', hex: '#77736D' },
  { name: 'Red', hex: '#E6321C' },
];

export function ShopPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { data: categoriesData } = useCategories();
  const seoCategory = slug ? (categoriesData || []).find((c: any) => c.slug === slug) : undefined;
  const categoryLabel = seoCategory?.name || (slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '');
  const [searchParams, setSearchParams] = useSearchParams();

  const { addItem } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const [localWishlist, setLocalWishlist] = useState<Set<string>>(new Set());

  const isProductInWishlist = (id: string) => {
    return localWishlist.has(id) || wishlist.some((item: any) => (item.product?.id || item.productId || item.id) === id);
  };

  const handleToggleWishlist = (id: string) => {
    triggerHaptic('light');
    const currentlyIn = isProductInWishlist(id);
    setLocalWishlist((prev) => {
      const next = new Set(prev);
      if (currentlyIn) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    toggleWishlist(id, currentlyIn);
  };

  // Selected filters from URL or state
  const initialCategory = slug || searchParams.get('category') || 'all';
  const [activeTab, setActiveTab] = useState<string>(initialCategory);
  const [collectionFilter, setCollectionFilter] = useState<'ALL' | 'NEW' | 'BESTSELLERS'>('ALL');
  const [sortOption, setSortOption] = useState<string>(searchParams.get('sort') || 'Recommended');

  // Sidebar filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory !== 'all' ? [initialCategory] : []
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [newArrivalsOnly, setNewArrivalsOnly] = useState<boolean>(false);

  // Mobile Drawer State
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState<boolean>(false);

  // Quick Add animation tracking
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Keep active tab in sync if the category in the URL changes (adjusted during render)
  const [syncedSlug, setSyncedSlug] = useState(slug);
  if (slug !== syncedSlug) {
    setSyncedSlug(slug);
    if (slug) {
      setActiveTab(slug);
      setSelectedCategories([slug]);
    }
  }

  // Fetch products from API (with fallback)
  const { data: apiProductsData, isLoading } = useProducts({
    categorySlug: activeTab !== 'all' ? activeTab : undefined,
    sort: sortOption.toLowerCase().includes('low') ? 'price_asc' : sortOption.toLowerCase().includes('high') ? 'price_desc' : 'newest',
    limit: 24,
  });

  const catalogProducts: ShopProduct[] = useMemo(() => {
    const rawApi = apiProductsData?.data;
    if (rawApi && rawApi.length > 0) {
      return rawApi.map((p: any, idx: number) => ({
        id: p.id || `api-${idx}`,
        name: p.title || p.name,
        slug: p.slug,
        category: (p.category?.name || 'T-SHIRT').toUpperCase(),
        categorySlug: p.category?.slug || 't-shirts',
        price: p.base_price ?? p.basePrice ?? 999,
        mrp: p.compare_at_price ?? p.compareAtPrice,
        discount: p.compare_at_price
          ? `${Math.round(((p.compare_at_price - p.base_price) / p.compare_at_price) * 100)}% OFF`
          : undefined,
        rating: p.rating || 5,
        reviewsCount: p.reviews_count || 48,
        image: resolveImageUrl(
          p.images?.[0]?.url ||
          p.images?.[0]?.object_key ||
          (typeof p.images?.[0] === 'string' ? p.images[0] : '') ||
          p.image_url ||
          p.imageUrl ||
          ''
        ),
        isBestseller: !!p.bestseller,
        badge: p.bestseller
          ? 'BESTSELLER'
          : p.badge_text || p.badgeText || (p.is_sale || p.isSale ? (p.sale_tag || p.saleTag || 'SALE') : undefined),
        badgeType: p.is_sale || p.isSale ? 'red' : p.bestseller ? 'black' : 'light',
        sizes: p.variants?.map((v: any) => v.size) || ['S', 'M', 'L'],
        colors: p.variants?.map((v: any) => v.colorHex || '#171717') || ['#171717'],
        tags: Array.isArray(p.tags) ? p.tags : [],
      }));
    }
    return DEFAULT_SHOP_PRODUCTS;
  }, [apiProductsData]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return catalogProducts.filter((product) => {
      // Category Tab filter
      if (activeTab === 'new-arrivals' && !product.isNew && product.badge !== 'NEW') {
        return false;
      }
      if (activeTab !== 'all' && activeTab !== 'new-arrivals') {
        if (activeTab === 'men' || activeTab === 'women') {
          const matchGender = product.tags?.some((t) => t.toLowerCase() === activeTab);
          if (!matchGender) return false;
        } else if (product.categorySlug !== activeTab && !product.category.toLowerCase().includes(activeTab.toLowerCase())) {
          return false;
        }
      }

      // Sidebar Category checkboxes
      if (selectedCategories.length > 0) {
        const matchesCategory = selectedCategories.some(
          (cat) => product.categorySlug === cat || product.category.toLowerCase().includes(cat.toLowerCase())
        );
        if (!matchesCategory) return false;
      }

      // Quick Collection pills
      if (collectionFilter === 'NEW' && !product.isNew && product.badge !== 'NEW') {
        return false;
      }
      if (collectionFilter === 'BESTSELLERS' && !product.isBestseller && product.badge !== 'BESTSELLER') {
        return false;
      }

      // Size filter
      if (selectedSizes.length > 0) {
        const matchesSize = selectedSizes.some((s) => product.sizes.includes(s));
        if (!matchesSize) return false;
      }

      // Price filter
      const min = minPrice ? Number(minPrice) : 0;
      const max = maxPrice ? Number(maxPrice) : Infinity;
      if (product.price < min || product.price > max) {
        return false;
      }

      // Color filter
      if (selectedColors.length > 0 && product.colors) {
        const matchesColor = selectedColors.some((c) =>
          product.colors?.some((pc) => pc.toLowerCase() === c.toLowerCase())
        );
        if (!matchesColor) return false;
      }

      // In stock
      if (inStockOnly && product.stock === 'SOLD OUT') {
        return false;
      }

      // New arrivals
      if (newArrivalsOnly && !product.isNew && product.badge !== 'NEW') {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortOption === 'Price: Low to High') return a.price - b.price;
      if (sortOption === 'Price: High to Low') return b.price - a.price;
      if (sortOption === 'Best Rated') return b.rating - a.rating;
      if (sortOption === 'Newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      return 0; // Recommended
    });
  }, [
    catalogProducts,
    activeTab,
    collectionFilter,
    selectedCategories,
    selectedSizes,
    minPrice,
    maxPrice,
    selectedColors,
    inStockOnly,
    newArrivalsOnly,
    sortOption,
  ]);

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedCategories([]);
    setSelectedSizes([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedColors([]);
    setInStockOnly(false);
    setNewArrivalsOnly(false);
    setCollectionFilter('ALL');
    setActiveTab('all');
    setSearchParams({}, { replace: true });
    triggerHaptic('light');
  };

  // Quick Add handler
  const handleQuickAdd = (product: ShopProduct) => {
    triggerHaptic('medium');
    const defaultSize = product.sizes[0] || 'M';
    addItem(`var-${product.id}-${defaultSize}`, 1);
    setQuickAddedId(product.id);
    setTimeout(() => {
      setQuickAddedId(null);
    }, 1500);
  };

  // Ensure body scroll is never left locked on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Close mobile filter on escape and manage body overflow cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileFilterOpen(false);
        setIsMobileSortOpen(false);
      }
    };
    if (isMobileFilterOpen || isMobileSortOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileFilterOpen, isMobileSortOpen]);

  return (
    <main className="bg-white text-[#0A0A0A] font-sans antialiased min-h-screen">
      <SEO
        // Category copy comes from the shared catalog helpers so it matches the prerendered page.
        title={slug ? categorySeoTitle(seoCategory || { name: categoryLabel }) : 'Shop Oversized T-Shirts, Hoodies & Streetwear Online in India | Bingooo®'}
        description={
          slug
            ? categorySeoDescription(seoCategory || { name: categoryLabel }, filteredProducts.length)
            : 'Shop Bingooo streetwear: heavyweight oversized t-shirts, hoodies and more in premium cotton. 100% secure prepaid checkout, free delivery across India, and 7-day easy exchange.'
        }
        keywords={slug ? `${categoryLabel.toLowerCase()}, ${categoryLabel.toLowerCase()} online india, bingooo` : 'oversized t-shirts for men, heavyweight t shirt india, streetwear brand india, bingooo'}
        canonical={slug ? categoryUrl(slug) : `${SITE_URL}/shop`}
        breadcrumbs={[
          { name: 'Home', url: `${SITE_URL}/` },
          { name: slug ? categoryLabel : 'Shop', url: slug ? categoryUrl(slug) : `${SITE_URL}/shop` },
        ]}
        schema={filteredProducts.length > 0 ? generateItemListSchema(
          filteredProducts.slice(0, 10).map((p) => ({ name: p.name, slug: p.slug, price: p.price, image: p.image })),
          slug ? `${categoryLabel} — Bingooo` : 'Bingooo Streetwear Collection',
        ) : undefined}
      />

      {/* =======================================================
           SHOP HERO (Storybook Sky Header)
      ======================================================= */}
      <section className="relative overflow-hidden border-b border-[#DDD3C5] bg-[#0F3540] py-10 sm:py-14">
        <img
          src="/art/promo-sky.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B2831]/80 via-[#0F3540]/45 to-transparent pointer-events-none"
        />
        <div className="container-bingooo relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 text-[#0F3540] text-[11px] font-bold tracking-wide mb-3 shadow-xs">
              240+ GSM Heavyweight Collection
            </span>

            <h1 className="my-1 font-script font-normal text-[clamp(40px,6vw,68px)] leading-[1.04] text-[#F7EEDB] drop-shadow-sm">
              Shop the Fit<span className="text-[#E6321C]">.</span>
            </h1>

            <p className="max-w-[500px] m-0 text-white/90 text-xs sm:text-sm leading-relaxed font-medium">
              Architectural everyday apparel engineered with super-combed cotton. Built to define, structured to last.
            </p>
          </div>

          <div className="text-xs font-bold text-[#0F3540] px-4 py-2 rounded-full border border-[#DDD3C5] bg-white/95 shadow-sm whitespace-nowrap">
            {filteredProducts.length} Styles Available
          </div>
        </div>
      </section>

      {/* =======================================================
           CATEGORY NAV (HORIZONTALLY SCROLLABLE ON MOBILE)
      ======================================================= */}
      <nav className="border-b border-[#DDD3C5] bg-[#FAF6EE] overflow-x-auto no-scrollbar scroll-smooth">
        <div className="container-bingooo flex gap-2 min-w-max py-3">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setActiveTab(tab.slug);
                if (tab.slug === 'all') {
                  setSelectedCategories([]);
                } else if (tab.slug !== 'new-arrivals') {
                  setSelectedCategories([tab.slug]);
                }
              }}
              className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                activeTab === tab.slug
                  ? 'bg-[#0F3540] text-white border-[#0F3540] shadow-xs'
                  : 'bg-white text-[#171717] border-[#DDD3C5] hover:border-[#0F3540]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="container-bingooo">
        {/* =======================================================
             SHOP TOOLBAR (DESKTOP)
        ======================================================= */}
        <div className="hidden md:flex py-5 justify-between items-center gap-5 border-b border-[#DDD3C5] mb-6">
          <div className="flex items-center gap-2">
            {(['ALL', 'NEW', 'BESTSELLERS'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setCollectionFilter(filter);
                }}
                className={`h-9 px-4 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                  collectionFilter === filter
                    ? 'bg-[#0F3540] text-white border-[#0F3540] shadow-xs'
                    : 'border-[#DDD3C5] bg-white text-[#171717] hover:border-[#0F3540]'
                }`}
              >
                {filter === 'ALL' ? 'All' : filter === 'NEW' ? 'New Drops' : 'Bestsellers'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#6F6A63] text-xs font-semibold">
              Sort by:
            </span>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="h-9 px-3.5 pr-8 rounded-full border border-[#DDD3C5] bg-white outline-none text-xs font-semibold text-[#171717] cursor-pointer focus:border-[#0F3540]"
            >
              <option value="Recommended">Recommended</option>
              <option value="Newest">Newest</option>
              <option value="Price: Low to High">Price: Low to High</option>
              <option value="Price: High to Low">Price: High to Low</option>
              <option value="Best Rated">Best Rated</option>
            </select>
          </div>
        </div>

        {/* =======================================================
             MOBILE TOOLBAR (CLEAN & TOUCH-OPTIMIZED)
        ======================================================= */}
        <div className="grid grid-cols-2 gap-2.5 my-4 md:hidden">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setIsMobileFilterOpen(true);
            }}
            className="h-11 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold text-[#171717] flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <SlidersHorizontal size={14} className="text-[#0F3540]" />
            <span>Filter {selectedCategories.length + selectedSizes.length > 0 ? `(${selectedCategories.length + selectedSizes.length})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setIsMobileSortOpen(true);
            }}
            className="h-11 rounded-full border border-[#0F3540] bg-[#0F3540] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ArrowUpDown size={14} />
            <span className="truncate">Sort: {sortOption}</span>
          </button>
        </div>

        {/* =======================================================
             SHOP LAYOUT (SIDEBAR + GRID)
        ======================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-6 lg:gap-8 pb-[100px]">

          {/* ── DESKTOP FILTERS SIDEBAR (Sticky Below Header) ── */}
          <aside className="hidden md:block sticky top-28 self-start max-h-[calc(100vh-130px)] overflow-y-auto p-5 bg-white rounded-2xl border border-[#DDD3C5] shadow-[0_6px_22px_-12px_rgba(15,53,64,0.1)] no-scrollbar">
            <div className="flex justify-between items-center pb-3.5 border-b border-[#DDD3C5]">
              <h2 className="m-0 text-xs font-bold uppercase tracking-wider text-[#0F3540]">
                Filters
              </h2>

              {(selectedCategories.length > 0 || selectedSizes.length > 0 || minPrice || maxPrice || selectedColors.length > 0) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="border-0 bg-transparent p-0 text-[#E6321C] text-[9px] font-black uppercase cursor-pointer hover:underline tracking-wider"
                >
                  CLEAR ALL
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="py-4 border-b border-[#DDD3C5]">
              <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase text-[#171717] tracking-wider">
                <span>Category</span>
                <span className="font-mono text-xs font-bold text-[#6F6A63]">−</span>
              </div>

              {FILTER_CATEGORIES.map((cat) => (
                <label key={cat.slug} className="flex items-center gap-2.5 mb-2 text-xs font-semibold text-[#5C574F] cursor-pointer hover:text-[#171717]">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.slug)}
                    onChange={() => {
                      setSelectedCategories((prev) =>
                        prev.includes(cat.slug) ? prev.filter((c) => c !== cat.slug) : [...prev, cat.slug]
                      );
                    }}
                    className="appearance-none w-4 h-4 rounded border border-[#CFC3B0] bg-white checked:bg-[#0F3540] checked:border-[#0F3540] relative checked:after:content-[''] checked:after:w-[4px] checked:after:h-[8px] checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:block checked:after:mx-auto checked:after:mt-[1px] transition-colors"
                  />
                  <span>{cat.label}</span>
                </label>
              ))}
            </div>

            {/* Size Filter */}
            <div className="py-4 border-b border-[#DDD3C5]">
              <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase text-[#171717] tracking-wider">
                <span>Size</span>
                <span className="font-mono text-xs font-bold text-[#6F6A63]">−</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {FILTER_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSizes((prev) =>
                        prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
                      );
                    }}
                    className={`h-8 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                      selectedSizes.includes(size)
                        ? 'bg-[#0F3540] text-white border-[#0F3540] shadow-sm'
                        : 'border-[#DDD3C5] bg-white text-[#171717] hover:bg-[#F7EEDB]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="py-4 border-b border-[#DDD3C5]">
              <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase text-[#171717] tracking-wider">
                <span>Price (₹)</span>
                <span className="font-mono text-xs font-bold text-[#6F6A63]">−</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="MIN"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full h-[36px] rounded-lg border border-[#DDD3C5] bg-white px-2.5 outline-none text-xs font-semibold focus:border-[#0F3540]"
                />
                <input
                  type="number"
                  placeholder="MAX"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full h-[36px] rounded-lg border border-[#DDD3C5] bg-white px-2.5 outline-none text-xs font-semibold focus:border-[#0F3540]"
                />
              </div>
            </div>

            {/* Color Filter */}
            <div className="py-4 border-b border-[#DDD3C5]">
              <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase text-[#171717] tracking-wider">
                <span>Color</span>
                <span className="font-mono text-xs font-bold text-[#6F6A63]">−</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {FILTER_COLORS.map((col) => {
                  const isSelected = selectedColors.includes(col.hex);
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => {
                        setSelectedColors((prev) =>
                          prev.includes(col.hex) ? prev.filter((c) => c !== col.hex) : [...prev, col.hex]
                        );
                      }}
                      className={`w-[26px] h-[26px] rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0F3540] ring-2 ring-[#E6321C] ring-offset-2 ring-offset-[#FAF6EE] scale-110'
                          : 'border-[#CFC3B0] hover:scale-105'
                      }`}
                      style={{
                        backgroundColor: col.hex,
                      }}
                      aria-label={col.name}
                      title={col.name}
                    />
                  );
                })}
              </div>
            </div>

            {/* Availability Filter */}
            <div className="py-4 border-b-0">
              <div className="flex justify-between items-center mb-3 text-xs font-bold uppercase text-[#171717] tracking-wider">
                <span>Status</span>
                <span className="font-mono text-xs font-bold text-[#6F6A63]">−</span>
              </div>

              <label className="flex items-center gap-2.5 mb-2 text-xs font-semibold text-[#5C574F] cursor-pointer hover:text-[#171717]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="appearance-none w-4 h-4 rounded border border-[#CFC3B0] bg-white checked:bg-[#0F3540] checked:border-[#0F3540] relative checked:after:content-[''] checked:after:w-[4px] checked:after:h-[8px] checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:block checked:after:mx-auto checked:after:mt-[1px] transition-colors"
                />
                <span>In Stock</span>
              </label>

              <label className="flex items-center gap-2.5 mb-2 text-xs font-semibold text-[#5C574F] cursor-pointer hover:text-[#171717]">
                <input
                  type="checkbox"
                  checked={newArrivalsOnly}
                  onChange={(e) => setNewArrivalsOnly(e.target.checked)}
                  className="appearance-none w-4 h-4 rounded border border-[#CFC3B0] bg-white checked:bg-[#0F3540] checked:border-[#0F3540] relative checked:after:content-[''] checked:after:w-[4px] checked:after:h-[8px] checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:block checked:after:mx-auto checked:after:mt-[1px] transition-colors"
                />
                <span>New Arrivals</span>
              </label>
            </div>
          </aside>

          {/* ── PRODUCT GRID & PAGINATION ── */}
          <div>
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-[35px] gap-x-[18px]">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-8 sm:p-12 text-center bg-white rounded-2xl border border-[#DDD3C5] shadow-sm">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-[#DDD3C5] bg-[#FAF6EE] grid place-items-center">
                  <Sparkles size={20} className="text-[#0F3540]" />
                </div>
                <h2 className="text-lg font-bold text-[#171717] mb-2">
                  Limited Atelier Production
                </h2>
                <p className="text-[#6F6A63] text-xs max-w-md mx-auto mb-6 leading-relaxed">
                  Garments in this selection are handcrafted in limited batches. Check back soon for the next drop or message our WhatsApp concierge for restock alerts.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#0F3540] text-white text-xs font-bold hover:bg-[#0B2831] transition-all cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <a
                    href={getWhatsAppUrl(`Hi Bingooo Atelier, I am looking for items in ${categoryLabel || 'the catalog'} — when is the next drop scheduled?`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-[#171717] text-xs font-bold border border-[#DDD3C5] hover:border-[#0F3540] transition-all no-underline"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp Concierge</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
                {filteredProducts.map((product) => {
                  const inWishlist = isProductInWishlist(product.id);
                  const isQuickAdded = quickAddedId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="min-w-0 group bg-white rounded-2xl border border-[#DDD3C5] hover:border-[#0F3540]/45 shadow-[0_6px_20px_-12px_rgba(15,53,64,0.1)] hover:shadow-[0_14px_30px_-12px_rgba(15,53,64,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                      onMouseEnter={() => prefetchProduct(product.slug)}
                      onTouchStart={() => prefetchProduct(product.slug)}
                    >
                      <div>
                        {/* Product Image Container */}
                        <div className="relative aspect-[4/5] overflow-hidden bg-[#F6F3EC] border-b border-[#DDD3C5]/50 p-2.5">
                          {/* Badges */}
                          {product.badge && (
                            <div className="absolute left-2.5 top-2.5 z-[3] flex flex-col gap-1">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wide uppercase ${
                                  product.badgeType === 'red'
                                    ? 'bg-[#E6321C] text-white'
                                    : product.badgeType === 'light'
                                    ? 'bg-white/95 text-[#0F3540] border border-[#DDD3C5]'
                                    : 'bg-[#0F3540] text-white'
                                }`}
                              >
                                {product.badge}
                              </span>
                            </div>
                          )}

                          {/* Wishlist Button */}
                          <button
                            type="button"
                            onClick={() => handleToggleWishlist(product.id)}
                            className={`absolute top-2.5 right-2.5 z-[4] w-8 h-8 rounded-full border border-[#DDD3C5] grid place-items-center transition-all cursor-pointer shadow-xs ${
                              inWishlist
                                ? 'bg-[#0F3540] text-white border-[#0F3540]'
                                : 'bg-white/95 text-[#171717] hover:border-[#E6321C] hover:text-[#E6321C]'
                            }`}
                            aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                          >
                            <Heart
                              size={13}
                              className={inWishlist ? 'fill-[#E6321C] text-[#E6321C]' : 'text-current'}
                            />
                          </button>

                          {/* Image Link */}
                          <Link to={`/product/${product.slug}`} className="block w-full h-full">
                            {product.image && !failedImages[product.id] ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                onError={() => {
                                  setFailedImages((prev) => ({ ...prev, [product.id]: true }));
                                }}
                              />
                            ) : (
                              <ProductPlaceholder name={product.name} category={product.category} />
                            )}
                          </Link>

                          {/* Quick Add Button */}
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className="hidden sm:flex items-center justify-center gap-1.5 absolute left-3 right-3 bottom-3 h-9 rounded-full bg-[#0F3540] text-white text-[11px] font-bold tracking-wide translate-y-[55px] group-hover:translate-y-0 transition-transform duration-200 cursor-pointer shadow-md hover:bg-[#E6321C]"
                          >
                            {isQuickAdded ? (
                              <>
                                <span>Added</span>
                                <Check size={12} />
                              </>
                            ) : (
                              'Quick Add'
                            )}
                          </button>
                        </div>

                        {/* Product Info */}
                        <div className="px-3.5 pt-3 pb-1">
                          <div className="mb-1 text-[#0F3540]/75 text-[10px] font-semibold">
                            {product.category}
                          </div>

                          <h2 className="m-0 mb-1.5 text-xs sm:text-[13px] font-bold text-[#171717] line-clamp-1">
                            <Link to={`/product/${product.slug}`} className="hover:text-[#0F3540] transition-colors">
                              {product.name}
                            </Link>
                          </h2>

                          {/* Rating */}
                          <div className="flex items-center gap-1.5 mb-2">
                            <div className="flex items-center gap-0.5 text-[#B7791F]">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  size={10}
                                  className={s <= product.rating ? 'fill-[#B7791F] text-[#B7791F]' : 'text-[#DDD3C5]'}
                                />
                              ))}
                            </div>
                            <span className="font-mono text-[#6F6A63] text-[10px]">
                              ({product.reviewsCount})
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Price Row */}
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-[#F2EDE4] flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold text-[#E6321C]">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>

                          {product.mrp && (
                            <span className="text-[#6F6A63] text-[10px] line-through">
                              ₹{product.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        {product.discount && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FDF0EE] text-[#E6321C] text-[9px] font-bold">
                            {product.discount}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {filteredProducts.length > 0 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button type="button" className="w-10 h-10 rounded-full border border-[#0F3540] bg-[#0F3540] text-white text-xs font-bold shadow-xs">
                  1
                </button>
                <button type="button" className="w-10 h-10 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold hover:border-[#0F3540]">
                  2
                </button>
                <button type="button" className="w-10 h-10 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold hover:border-[#0F3540]">
                  3
                </button>
                <button type="button" className="w-10 h-10 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold hover:bg-[#0F3540] hover:text-white transition-colors">
                  →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =======================================================
           MOBILE FILTER DRAWER
      ======================================================= */}
      {isMobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex"
          onClick={() => setIsMobileFilterOpen(false)}
        >
          <aside
            className="w-[min(350px,90%)] h-full p-6 bg-[#FAF6EE] border-r border-[#DDD3C5] overflow-y-auto shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-[#DDD3C5]">
                <h2 className="m-0 font-script text-[26px] text-[#0F3540] leading-none">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-8 h-8 rounded-full border border-[#DDD3C5] bg-white text-base font-bold grid place-items-center hover:bg-[#0F3540] hover:text-white transition-all cursor-pointer"
                >
                  ×
                </button>
              </div>

              {/* Category */}
              <div className="py-4 border-b border-[#DDD3C5]">
                <div className="text-xs font-bold uppercase text-[#171717] mb-3 tracking-wider">Category</div>
                {FILTER_CATEGORIES.map((cat) => (
                  <label key={cat.slug} className="flex items-center gap-2.5 mb-2.5 text-xs font-semibold text-[#5C574F] cursor-pointer hover:text-[#171717]">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.slug)}
                      onChange={() => {
                        setSelectedCategories((prev) =>
                          prev.includes(cat.slug) ? prev.filter((c) => c !== cat.slug) : [...prev, cat.slug]
                        );
                      }}
                      className="appearance-none w-4 h-4 rounded border border-[#CFC3B0] bg-white checked:bg-[#0F3540] checked:border-[#0F3540] relative checked:after:content-[''] checked:after:w-[4px] checked:after:h-[8px] checked:after:border-r-2 checked:after:border-b-2 checked:after:border-white checked:after:rotate-45 checked:after:block checked:after:mx-auto checked:after:mt-[1px] transition-colors"
                    />
                    <span>{cat.label}</span>
                  </label>
                ))}
              </div>

              {/* Size */}
              <div className="py-4 border-b border-[#DDD3C5]">
                <div className="text-xs font-bold uppercase text-[#171717] mb-3 tracking-wider">Size</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {FILTER_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSizes((prev) =>
                          prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
                        );
                      }}
                      className={`h-9 rounded-lg border text-[11px] font-bold transition-all ${
                        selectedSizes.includes(size)
                          ? 'bg-[#0F3540] text-white border-[#0F3540] shadow-sm'
                          : 'border-[#DDD3C5] bg-white text-[#171717]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="py-4 border-b border-[#DDD3C5]">
                <div className="text-xs font-bold uppercase text-[#171717] mb-3 tracking-wider">Price (₹)</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="MIN"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-9 rounded-lg border border-[#DDD3C5] bg-white px-2.5 text-xs font-semibold outline-none focus:border-[#0F3540]"
                  />
                  <input
                    type="number"
                    placeholder="MAX"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-9 rounded-lg border border-[#DDD3C5] bg-white px-2.5 text-xs font-semibold outline-none focus:border-[#0F3540]"
                  />
                </div>
              </div>

              {/* Color */}
              <div className="py-4 border-b-0">
                <div className="text-xs font-bold uppercase text-[#171717] mb-3 tracking-wider">Color</div>
                <div className="flex flex-wrap gap-2.5">
                  {FILTER_COLORS.map((col) => {
                    const isSelected = selectedColors.includes(col.hex);
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setSelectedColors((prev) =>
                            prev.includes(col.hex) ? prev.filter((c) => c !== col.hex) : [...prev, col.hex]
                          );
                        }}
                        className={`w-7 h-7 rounded-full border transition-all ${isSelected ? 'border-[#0F3540] ring-2 ring-[#E6321C] ring-offset-2 ring-offset-[#FAF6EE] scale-110' : 'border-[#CFC3B0]'}`}
                        style={{ backgroundColor: col.hex }}
                        aria-label={col.name}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#DDD3C5] flex gap-2.5">
              <button
                type="button"
                onClick={handleClearFilters}
                className="flex-1 h-12 rounded-full border border-[#DDD3C5] bg-white text-xs font-bold uppercase tracking-wider hover:border-[#0F3540] transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 h-12 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors"
              >
                Apply ({filteredProducts.length})
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* =======================================================
           MOBILE SORT SHEET
      ======================================================= */}
      {isMobileSortOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setIsMobileSortOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-[#FAF6EE] p-6 border-t border-x border-[#DDD3C5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-4 border-b border-[#DDD3C5] mb-4">
              <h3 className="m-0 font-script text-[24px] text-[#0F3540]">Sort by</h3>
              <button
                type="button"
                onClick={() => setIsMobileSortOpen(false)}
                className="w-8 h-8 rounded-full border border-[#DDD3C5] bg-white grid place-items-center text-sm font-bold hover:bg-[#0F3540] hover:text-white transition-colors"
              >
                ×
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {[
                'Recommended',
                'Newest',
                'Price: Low to High',
                'Price: High to Low',
                'Best Rated',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSortOption(opt);
                    setIsMobileSortOpen(false);
                  }}
                  className={`py-3 px-4 rounded-xl text-left text-xs font-bold uppercase border transition-all ${
                    sortOption === opt
                      ? 'bg-[#0F3540] text-white border-[#0F3540] shadow-sm'
                      : 'bg-white text-[#171717] border-[#DDD3C5] hover:bg-[#F7EEDB]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ShopPage;
