import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  X,
  Package,
  ChevronRight,
  Phone,
  Eye,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useCartStore } from '../../store/cart';
import { useAuthStore } from '../../store/auth';
import { useUIStore } from '../../store/ui';
import { Logo } from '../ui/Logo';
import { WhatsAppIcon } from '../ui/SocialIcons';
import { getWhatsAppUrl } from '../../lib/social';
import { triggerHaptic } from '../../lib/native/capacitorBridge';
import { preloadRouteChunk } from '../../lib/utils/preloader';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Men', href: '/shop?category=men' },
  { label: 'Women', href: '/shop?category=women' },
  { label: 'Custom Studio', href: '/customize' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const categoryShortcuts = [
  { label: 'T-Shirts', spec: '240+ GSM', sub: 'Oversized & Heavy', href: '/category/t-shirts' },
  { label: 'Hoodies', spec: '400 GSM', sub: 'Boxy Winter Fleece', href: '/category/hoodies' },
  { label: 'Shirts', spec: 'RELAXED', sub: 'Cuban & Atelier Cut', href: '/category/shirts' },
  { label: 'Custom Studio', spec: 'DTF', sub: 'Print Your Own Art', href: '/customize' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);
  const openMobileMenu = useUIStore((s) => s.openMobileMenu);
  const closeMobileMenu = useUIStore((s) => s.closeMobileMenu);
  const openSearchModal = useUIStore((s) => s.openSearchModal);
  const location = useLocation();

  const itemCount = useCartStore((s) => s.itemCount);
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, location.search, closeMobileMenu]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileMenu();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen, closeMobileMenu]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-200 border-b border-[#DDD3C5]',
        isScrolled ? 'shadow-[0_6px_24px_-8px_rgba(15,53,64,0.12)] bg-[#F7EEDB]/95 backdrop-blur-md' : 'bg-[#F7EEDB]'
      )}
    >
      {/* ─── Announcement Bar (Deep Teal) ─── */}
      <div className="bg-[#0F3540] text-white">
        <div className="container-bingooo min-h-[34px] flex items-center justify-between text-[11px] font-medium tracking-wide select-none py-1">
          <div className="flex items-center gap-2 truncate">
            <Sparkles className="w-3.5 h-3.5 text-[#F7EEDB] shrink-0" />
            <span className="truncate">
              Free Pan-India Delivery on All Prepaid Orders · Bespoke <span className="font-bold text-[#F7EEDB]">Custom Studio</span> Available
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-5 shrink-0 text-white/85">
            <a
              href={getWhatsAppUrl('Hi Bingooo, I would like to inquire about a bulk order for custom apparel.')}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F7EEDB] transition-colors inline-flex items-center gap-1.5"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Bulk Orders</span>
            </a>
            <Link to="/track-order" className="hover:text-white transition-colors">
              Track Order
            </Link>
            <Link to="/faq" className="hover:text-white transition-colors">
              Help
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Main Header ─── */}
      <nav className="h-[64px] md:h-[70px] flex items-center relative z-40">
        <div className="w-[min(calc(100%-32px),1440px)] md:w-[min(calc(100%-48px),1440px)] mx-auto flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <Link
            to="/"
            className="text-[28px] md:text-[32px] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap text-[#0F3540] hover:opacity-90 transition-opacity"
            aria-label="Bingooo Home"
          >
            Bingooo<span className="text-[#E6321C]">.</span>
          </Link>

          {/* Center: Clean Horizontal Nav Links */}
          <div className="hidden md:flex items-center gap-7 lg:gap-8">
            {navLinks.map((link) => {
              const isRoot = link.href === '/';
              const isActive = isRoot
                ? location.pathname === '/'
                : link.href.includes('?')
                  ? location.pathname === link.href.split('?')[0] && location.search === `?${link.href.split('?')[1]}`
                  : location.pathname === link.href;

              return (
                <Link
                  key={link.label}
                  to={link.href}
                  onMouseEnter={() => preloadRouteChunk(link.href)}
                  onTouchStart={() => preloadRouteChunk(link.href)}
                  className={cn(
                    'py-2 text-[13px] font-semibold transition-colors relative',
                    isActive
                      ? 'text-[#0F3540] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#0F3540]'
                      : 'text-[#171717]/75 hover:text-[#0F3540]'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right: Clean Icon Actions */}
          <div className="flex items-center justify-end gap-1 sm:gap-2.5">
            <button
              onClick={() => {
                triggerHaptic('light');
                openSearchModal();
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#171717] hover:bg-[#EDE0CC]/70 hover:text-[#0F3540] transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-[19px] h-[19px] stroke-[1.75]" />
            </button>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              onMouseEnter={() => preloadRouteChunk('/account')}
              className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-[#171717] hover:bg-[#EDE0CC]/70 hover:text-[#0F3540] transition-colors"
              aria-label={isAuthenticated ? 'Account' : 'Login'}
            >
              <User className="w-[19px] h-[19px] stroke-[1.75]" />
            </Link>

            <Link
              to="/account/wishlist"
              onClick={() => triggerHaptic('light')}
              onMouseEnter={() => preloadRouteChunk('/account')}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#171717] hover:bg-[#EDE0CC]/70 hover:text-[#E6321C] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.75]" />
            </Link>

            <button
              onClick={() => {
                triggerHaptic('light');
                openCartDrawer();
              }}
              onMouseEnter={() => preloadRouteChunk('/cart')}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#171717] hover:bg-[#EDE0CC]/70 hover:text-[#0F3540] transition-colors cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.75]" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#E6321C] text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => {
                triggerHaptic('light');
                openMobileMenu();
              }}
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#171717] hover:bg-[#EDE0CC]/70 transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ─── Mobile Slide-Over Drawer ─── */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <>
                <m.div
                  key="mobile-nav-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={closeMobileMenu}
                  onTouchMove={(e) => e.preventDefault()}
                  className="fixed inset-0 z-[9998] bg-[#0F3540]/45 backdrop-blur-xs md:hidden"
                  aria-hidden="true"
                />

                <m.div
                  key="mobile-nav-drawer"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  className="fixed top-0 bottom-0 left-0 z-[9999] w-[88vw] max-w-[360px] h-[100dvh] max-h-[100dvh] bg-[#F7EEDB] border-r border-[#DDD3C5] shadow-2xl flex flex-col overflow-hidden md:hidden overscroll-contain"
                  role="dialog"
                  aria-label="Mobile Navigation"
                >
                  {/* Drawer Header */}
                  <div className="p-4 border-b border-[#DDD3C5] flex items-center justify-between bg-[#F7EEDB] shrink-0">
                    <Logo variant="dark" size="sm" withTagline={false} />
                    <button
                      onClick={() => {
                        triggerHaptic('light');
                        closeMobileMenu();
                      }}
                      className="w-8 h-8 rounded-full border border-[#DDD3C5] bg-white hover:bg-[#0F3540] hover:text-white flex items-center justify-center text-[#171717] transition-colors cursor-pointer"
                      aria-label="Close menu"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Drawer Content */}
                  <div className="flex-1 px-4 py-4 space-y-5 overflow-y-auto text-left overscroll-contain no-scrollbar">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        closeMobileMenu();
                        openSearchModal();
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-white border border-[#DDD3C5] text-xs text-[#6F6A63] font-sans shadow-2xs hover:border-[#0F3540] transition-colors text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Search size={15} className="text-[#0F3540]" />
                        <span>Search tees, hoodies, fits...</span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-[#6F6A63] bg-[#F7EEDB] px-2 py-0.5 rounded-full">
                        ⌘K
                      </span>
                    </button>

                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#6F6A63] block px-1 mb-2">
                        Explore
                      </span>
                      {navLinks.map((link) => (
                        <Link
                          key={link.label}
                          to={link.href}
                          onClick={closeMobileMenu}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#EDE0CC]/60 text-[#171717] font-semibold text-sm transition-colors group"
                        >
                          <span>{link.label}</span>
                          <ChevronRight size={15} className="text-[#6F6A63] group-hover:text-[#0F3540] group-hover:translate-x-0.5 transition-all" />
                        </Link>
                      ))}
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[#DDD3C5]">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#6F6A63] block px-1">
                        Popular Fits
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {categoryShortcuts.map((cat) => (
                          <Link
                            key={cat.label}
                            to={cat.href}
                            onClick={() => {
                              triggerHaptic('light');
                              closeMobileMenu();
                            }}
                            className="p-2.5 rounded-xl bg-white border border-[#DDD3C5] hover:border-[#0F3540] transition-all flex flex-col justify-between group"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold text-[#171717] group-hover:text-[#0F3540] transition-colors">
                                {cat.label}
                              </span>
                              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-[#F7EEDB] text-[#0F3540]">
                                {cat.spec}
                              </span>
                            </div>
                            <span className="text-[10px] text-[#6F6A63] mt-1 leading-tight">
                              {cat.sub}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 pt-3 border-t border-[#DDD3C5]">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#6F6A63] block px-1 mb-1">
                        Help & Services
                      </span>
                      <Link
                        to="/size-guide"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-[#171717] hover:bg-[#EDE0CC]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Ruler size={14} className="text-[#0F3540]" />
                          <span>Size & Fit Guide</span>
                        </div>
                        <ChevronRight size={13} className="text-[#6F6A63]" />
                      </Link>
                      <Link
                        to="/track-order"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-[#171717] hover:bg-[#EDE0CC]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Package size={14} className="text-[#0F3540]" />
                          <span>Track Your Order</span>
                        </div>
                        <ChevronRight size={13} className="text-[#6F6A63]" />
                      </Link>
                      <Link
                        to="/about"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-[#171717] hover:bg-[#EDE0CC]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Eye size={14} className="text-[#0F3540]" />
                          <span>Our Story</span>
                        </div>
                        <ChevronRight size={13} className="text-[#6F6A63]" />
                      </Link>
                      <Link
                        to="/contact"
                        onClick={closeMobileMenu}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-[#171717] hover:bg-[#EDE0CC]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Phone size={14} className="text-[#0F3540]" />
                          <span>Contact Us</span>
                        </div>
                        <ChevronRight size={13} className="text-[#6F6A63]" />
                      </Link>
                    </div>

                    <div className="pt-3 border-t border-[#DDD3C5]">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={isAuthenticated ? '/account' : '/login'}
                          onClick={closeMobileMenu}
                          className="flex items-center justify-center gap-2 p-2.5 rounded-full bg-white border border-[#DDD3C5] text-xs font-bold text-[#171717] hover:border-[#0F3540] transition-colors"
                        >
                          <User size={14} className="text-[#0F3540]" />
                          <span>{isAuthenticated ? 'My Account' : 'Sign In'}</span>
                        </Link>
                        <Link
                          to="/account/wishlist"
                          onClick={closeMobileMenu}
                          className="flex items-center justify-center gap-2 p-2.5 rounded-full bg-white border border-[#DDD3C5] text-xs font-bold text-[#171717] hover:border-[#E6321C] transition-colors"
                        >
                          <Heart size={14} className="text-[#E6321C]" />
                          <span>Wishlist</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div
                    className="p-3.5 border-t border-[#DDD3C5] bg-[#F7EEDB] space-y-2 text-left shrink-0"
                    style={{ paddingBottom: 'max(14px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}
                  >
                    <a
                      href={getWhatsAppUrl('Hi Bingooo, I would like to inquire about your apparel.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#0F3540] hover:bg-[#0B2831] text-white text-xs font-bold tracking-wide transition-colors shadow-sm cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                      <span>WhatsApp Concierge</span>
                    </a>
                    <div className="text-center text-[10px] font-medium text-[#6F6A63]">
                      Bingooo &bull; Wear what defines you.
                    </div>
                  </div>
                </m.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
