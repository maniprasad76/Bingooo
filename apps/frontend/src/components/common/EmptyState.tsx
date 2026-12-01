import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ShoppingBag, Search, Heart, Shirt, Package, Sparkles, ArrowRight, Compass } from 'lucide-react';
import { useProducts } from '../../hooks/useProducts';

export interface EmptyStateProps {
  icon?: 'bag' | 'search' | 'heart' | 'shirt' | 'package' | 'compass';
  title?: string;
  subtitle?: string;
  description?: string;
  actionText?: string;
  actionTo?: string;
  secondaryActionText?: string;
  secondaryActionTo?: string;
  showSuggestions?: boolean;
  className?: string;
}

const ICONS = {
  bag: ShoppingBag,
  search: Search,
  heart: Heart,
  shirt: Shirt,
  package: Package,
  compass: Compass,
};


export function EmptyState({
  icon = 'shirt',
  title = 'ATELIER RACK IS EMPTY',
  subtitle = 'NO ITEMS TO DISPLAY',
  description = 'Our tailors in Srikakulam are busy crafting fresh 240 GSM drops. Explore our signature ready-to-wear streetwear collection.',
  actionText = 'EXPLORE THE COLLECTION',
  actionTo = '/shop',
  secondaryActionText,
  secondaryActionTo,
  showSuggestions = true,
  className = '',
}: EmptyStateProps) {
  const IconComponent = ICONS[icon] || Shirt;
  // Real catalog only; the shelf is hidden while the store has no products.
  const { data: picksData } = useProducts({ limit: 3 });
  const suggestions = (picksData?.data ?? []).slice(0, 3).map((p: any) => ({
    id: String(p.id),
    title: p.title || p.name,
    category: p.category?.name || 'Bingooo',
    tag: p.fabric || (p.gsm ? `${p.gsm} GSM` : 'Heavyweight'),
    price: Number(p.base_price ?? p.basePrice ?? 0),
    slug: p.slug || p.id,
  }));

  return (
    <div className={`w-full max-w-4xl mx-auto px-4 py-12 sm:py-16 text-center ${className}`}>
      {/* Animated Atelier Badge Container */}
      <m.div
        initial={{ opacity: 0, scale: 0.88, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#FAF6EE] border border-[#DDD3C5] shadow-sm flex items-center justify-center mb-6"
      >
        <div className="absolute -top-2 -right-2 p-1.5 rounded-full bg-[#E6321C] text-white shadow-sm">
          <Sparkles size={13} />
        </div>
        <IconComponent size={40} className="text-[#0F3540]" />
      </m.div>

      {/* Subtitle tag */}
      {subtitle && (
        <span className="inline-block px-3.5 py-1 rounded-full border border-[#DDD3C5] bg-white text-[#0F3540] text-[11px] font-bold uppercase tracking-widest mb-3 shadow-xs">
          {subtitle}
        </span>
      )}

      {/* Title */}
      <h2 className="font-script text-3xl sm:text-4xl text-[#0F3540] max-w-lg mx-auto leading-tight">
        {title}
      </h2>

      {/* Description */}
      <p className="mt-3 text-xs sm:text-sm text-[#6F6A63] font-sans max-w-md mx-auto leading-relaxed">
        {description}
      </p>

      {/* Actions */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
        {actionText && actionTo && (
          <Link
            to={actionTo}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white font-bold text-xs tracking-wider transition-all shadow-sm"
          >
            <span>{actionText}</span>
            <ArrowRight size={14} />
          </Link>
        )}

        {secondaryActionText && secondaryActionTo && (
          <Link
            to={secondaryActionTo}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full border border-[#DDD3C5] bg-white hover:border-[#0F3540] hover:bg-[#FAF6EE] text-[#171717] font-bold text-xs tracking-wider transition-all shadow-xs"
          >
            <Sparkles size={14} className="text-[#E6321C]" />
            <span>{secondaryActionText}</span>
          </Link>
        )}
      </div>

      {/* Quick Suggestions Shelf */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="mt-14 pt-10 border-t border-[#DDD3C5] text-left">
          <div className="flex items-center justify-between mb-5">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#E6321C] font-bold">
                Recommended Drops
              </span>
              <h3 className="font-script text-2xl text-[#0F3540] mt-0.5">
                Popular In Atelier Today
              </h3>
            </div>
            <Link
              to="/shop"
              className="text-xs font-bold text-[#0F3540] hover:text-[#E6321C] inline-flex items-center gap-1 tracking-wide"
            >
              <span>View All</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {suggestions.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.slug}`}
                className="group p-4 rounded-2xl bg-white border border-[#DDD3C5] shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex items-center justify-between"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-[#6F6A63] tracking-wide">
                    {item.category} • {item.tag}
                  </span>
                  <h4 className="font-bold text-xs sm:text-sm text-[#171717] group-hover:text-[#0F3540] transition-colors line-clamp-1">
                    {item.title}
                  </h4>
                  <span className="font-mono font-bold text-xs text-[#E6321C]">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#FAF6EE] border border-[#DDD3C5] flex items-center justify-center text-[#0F3540] group-hover:bg-[#0F3540] group-hover:text-white group-hover:border-[#0F3540] transition-colors shrink-0">
                  <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
