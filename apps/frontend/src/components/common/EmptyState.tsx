import { Link } from 'react-router-dom';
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
  description = 'Explore our 240 GSM essentials or design your own piece in Custom Studio.',
  actionText = 'EXPLORE THE COLLECTION',
  actionTo = '/shop',
  secondaryActionText,
  secondaryActionTo,
  showSuggestions = true,
  className = '',
}: EmptyStateProps) {
  const IconComponent = ICONS[icon] || Shirt;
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
      <div className="relative mx-auto w-20 h-20 rounded-2xl bg-[#FAFAFA] border border-[#E5E5E5] flex items-center justify-center mb-6">
        <IconComponent size={32} className="text-[#111111] stroke-[1.5]" />
      </div>

      {subtitle && (
        <span className="inline-block px-3 py-1 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] text-[#737373] text-[10px] font-mono font-semibold uppercase tracking-widest mb-3">
          {subtitle}
        </span>
      )}

      <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] max-w-lg mx-auto leading-tight">
        {title}
      </h2>

      <p className="mt-2.5 text-xs sm:text-sm text-[#737373] font-sans max-w-md mx-auto leading-relaxed">
        {description}
      </p>

      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
        {actionText && actionTo && (
          <Link
            to={actionTo}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white font-semibold text-xs tracking-wide transition-colors"
          >
            <span>{actionText}</span>
            <ArrowRight size={14} />
          </Link>
        )}

        {secondaryActionText && secondaryActionTo && (
          <Link
            to={secondaryActionTo}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full border border-[#D4D4D4] bg-white hover:border-[#111111] text-[#111111] font-semibold text-xs tracking-wide transition-colors"
          >
            <Sparkles size={14} />
            <span>{secondaryActionText}</span>
          </Link>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="mt-14 pt-10 border-t border-[#E5E5E5] text-left">
          <div className="flex items-center justify-between mb-5">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#737373] font-semibold">
                Recommended Drops
              </span>
              <h3 className="font-heading font-bold text-xl text-[#111111] mt-0.5">
                Popular In Atelier
              </h3>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold text-[#111111] hover:opacity-70 inline-flex items-center gap-1 tracking-wide"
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
                className="group p-4 rounded-xl bg-white border border-[#E5E5E5] hover:border-[#111111] transition-all flex items-center justify-between"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[#737373] tracking-wide">
                    {item.category} &bull; {item.tag}
                  </span>
                  <h4 className="font-semibold text-xs sm:text-sm text-[#111111] line-clamp-1">
                    {item.title}
                  </h4>
                  <span className="font-mono font-bold text-xs text-[#111111]">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center text-[#111111] group-hover:bg-[#111111] group-hover:text-white group-hover:border-[#111111] transition-colors shrink-0">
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
